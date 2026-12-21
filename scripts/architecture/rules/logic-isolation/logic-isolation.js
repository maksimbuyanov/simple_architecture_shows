import { existsSync, statSync } from "node:fs";
import path from "node:path";

import {
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../../lib/common.js";

/**
 * Конфиг правила logic-isolation. Значения по умолчанию описывают этот
 * проект; при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Имя папки с приватной логикой компонента. */
	logicDir: "logic",
	/** Имя файла-входа компонента. */
	indexFile: "index.tsx",
	/** Префикс алиаса для абсолютных импортов. */
	aliasPrefix: "~/",
});

function isLocalSpecifier(specifier, config) {
	return (
		specifier === "." ||
		specifier === ".." ||
		specifier === "~" ||
		specifier.startsWith("./") ||
		specifier.startsWith("../") ||
		specifier.startsWith(config.aliasPrefix)
	);
}

function isRelativeSpecifier(specifier) {
	return (
		specifier === "." ||
		specifier === ".." ||
		specifier.startsWith("./") ||
		specifier.startsWith("../")
	);
}

function cleanSpecifier(specifier) {
	return specifier.split(/[?#]/, 1)[0];
}

function resolveTarget(root, file, specifier, config) {
	const clean = cleanSpecifier(specifier);
	if (clean === "~") {
		return path.join(root, "src");
	}
	if (clean.startsWith(config.aliasPrefix)) {
		return path.resolve(
			path.join(root, "src"),
			clean.slice(config.aliasPrefix.length),
		);
	}
	return path.resolve(path.dirname(file), clean);
}

function isDirectory(target) {
	try {
		return statSync(target).isDirectory();
	} catch {
		return false;
	}
}

function isInside(parent, target) {
	return target === parent || target.startsWith(`${parent}${path.sep}`);
}

/**
 * Находит ближайшую папку logic по пути цели. Логика без index-файла
 * компонента (например, src/logic) не проверяется; logic страницы тоже
 * приватна и доступна только её index.tsx.
 */
function findLogicOwner(target, config) {
	let directory =
		isDirectory(target) || path.basename(target) === config.logicDir
			? target
			: path.dirname(target);

	while (true) {
		if (path.basename(directory) === config.logicDir) {
			const owner = path.dirname(directory);
			if (!existsSync(path.join(owner, config.indexFile))) {
				return null;
			}
			return { logicRoot: directory, owner };
		}

		const parent = path.dirname(directory);
		if (parent === directory) {
			return null;
		}
		directory = parent;
	}
}

export function checkLogicIsolation(
	root,
	startPath = "src",
	config = DEFAULT_CONFIG,
	input,
) {
	const diagnostics = [];

	for (const file of input ? [input.file] : getSourceFiles(root, startPath)) {
		if (![".ts", ".tsx", ".js", ".jsx"].includes(path.extname(file))) {
			continue;
		}
		const sourceFile = input?.ast ?? parseSourceFile(file);

		for (const reference of input?.references ??
			getModuleReferences(sourceFile)) {
			if (!isLocalSpecifier(reference.specifier, config)) {
				continue;
			}

			const target = resolveTarget(root, file, reference.specifier, config);
			const logic = findLogicOwner(target, config);
			if (!logic) {
				continue;
			}

			// Импорты внутри того же logic не регулируются этим правилом.
			if (isInside(logic.logicRoot, file)) {
				continue;
			}

			const isOwnerIndex = file === path.join(logic.owner, config.indexFile);

			if (isOwnerIndex) {
				if (!isRelativeSpecifier(reference.specifier)) {
					diagnostics.push({
						file: relativePath(root, file),
						line: getLine(sourceFile, reference.node),
						message: `Импорт из logic разрешён только относительным путём: "${reference.specifier}".`,
					});
				}
				continue;
			}

			diagnostics.push({
				file: relativePath(root, file),
				line: getLine(sourceFile, reference.node),
				message: `Импорт в приватный logic компонента «${relativePath(
					root,
					logic.owner,
				)}» запрещён: доступен только из его ${config.indexFile} (относительным путём).`,
			});
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "logic-isolation", checkLogicIsolation, "src");
