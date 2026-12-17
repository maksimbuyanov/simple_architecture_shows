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
 * Конфиг правила child-internals. Значения по умолчанию описывают этот
 * проект; при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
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

/** Ближайший компонент — папка с index-файлом (включая текущую папку файла). */
function findComponentRoot(startDirectory, root, config) {
	let directory = startDirectory;

	while (isInside(root, directory)) {
		if (existsSync(path.join(directory, config.indexFile))) {
			return directory;
		}
		const parent = path.dirname(directory);
		if (parent === directory) {
			break;
		}
		directory = parent;
	}

	return null;
}

/**
 * Самый верхний дочерний компонент на пути от текущего компонента к цели.
 * Именно его границу нельзя пересекать: если цель лежит внутри дочернего
 * компонента, разрешён только его публичный index-файл.
 */
function findChildRoot(sourceRoot, target, config) {
	const targetDirectory = isDirectory(target) ? target : path.dirname(target);
	if (
		!isInside(sourceRoot, targetDirectory) ||
		targetDirectory === sourceRoot
	) {
		return null;
	}

	const relative = path.relative(sourceRoot, targetDirectory);
	let directory = sourceRoot;

	for (const segment of relative.split(path.sep)) {
		directory = path.join(directory, segment);
		if (existsSync(path.join(directory, config.indexFile))) {
			return directory;
		}
	}

	return null;
}

function findTopmostComponentRoot(startDirectory, root, config) {
	let directory = startDirectory;
	let topmost = null;

	while (isInside(root, directory)) {
		if (existsSync(path.join(directory, config.indexFile))) {
			topmost = directory;
		}
		const parent = path.dirname(directory);
		if (parent === directory) {
			break;
		}
		directory = parent;
	}

	return topmost;
}

function findBoundaryRoot(sourceRoot, target, root, config) {
	const anchorRoot =
		sourceRoot ??
		findTopmostComponentRoot(
			isDirectory(target) ? target : path.dirname(target),
			root,
			config,
		);
	return anchorRoot ? findChildRoot(anchorRoot, target, config) : null;
}

function isPublicEntry(target, childRoot, config) {
	return (
		target === childRoot ||
		target === path.join(childRoot, config.indexFile) ||
		target === path.join(childRoot, "index")
	);
}

export function checkChildInternals(
	root,
	startPath = "src",
	config = DEFAULT_CONFIG,
) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (![".ts", ".tsx", ".js", ".jsx"].includes(path.extname(file))) {
			continue;
		}

		const sourceRoot = findComponentRoot(path.dirname(file), root, config);
		const sourceFile = parseSourceFile(file);

		for (const reference of getModuleReferences(sourceFile)) {
			if (!isLocalSpecifier(reference.specifier, config)) {
				continue;
			}

			const target = resolveTarget(root, file, reference.specifier, config);
			const boundaryRoot = findBoundaryRoot(sourceRoot, target, root, config);
			if (!boundaryRoot || isPublicEntry(target, boundaryRoot, config)) {
				continue;
			}

			diagnostics.push({
				file: relativePath(root, file),
				line: getLine(sourceFile, reference.node),
				message: `Импорт заходит во внутренности дочернего компонента «${relativePath(
					root,
					boundaryRoot,
				)}». Разрешён только его публичный ${config.indexFile}.`,
			});
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "child-internals", checkChildInternals, "src");
