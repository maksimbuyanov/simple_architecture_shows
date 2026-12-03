import { existsSync, statSync } from "node:fs";
import path from "node:path";

import {
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
	toPosix,
} from "../lib/common.js";

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

/**
 * Конфиг правила module-isolation. Значения по умолчанию описывают этот
 * проект; при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Корень модулей относительно корня проекта (без завершающего слэша). */
	modulesRoot: "src/modules",
	/** Имя файла-входа компонента. */
	indexFile: "index.tsx",
	/** Префикс алиаса для абсолютных импортов. */
	aliasPrefix: "~/",
	/** Папка приватных tasks компонента — граница «компонент/tasks». */
	privateTasksDir: "logic/tasks",
	/**
	 * Разрешённые общие слои вне модулей (крос-фичевый код). Правило считает
	 * «не модулем» всё, что лежит вне modulesRoot; этот список фиксирует
	 * принятые в проекте общие слои для документации и будущих проверок.
	 */
	sharedLayers: [
		"src/shared",
		"src/core",
		"src/storages",
		"src/logic",
		"src/tasks",
		"src/libs",
	],
});

function modulesPrefix(config) {
	return `${config.modulesRoot}/`;
}

function privateTasksPattern(config) {
	return new RegExp(`(?:^|/)${config.privateTasksDir}(?:/|$)`);
}

/** Модуль = первый сегмент пути после корня модулей */
export function getModuleName(root, target, config = DEFAULT_CONFIG) {
	const prefix = modulesPrefix(config);
	const relative = toPosix(path.relative(root, target));
	if (!relative.startsWith(prefix)) {
		return null;
	}

	const [name] = relative.slice(prefix.length).split("/");
	return name || null;
}

function resolveSpecifier(root, file, specifier, config) {
	const clean = specifier.split(/[?#]/, 1)[0];

	if (clean === "~") {
		return path.join(root, "src");
	}
	if (clean.startsWith(config.aliasPrefix)) {
		return path.resolve(root, "src", clean.slice(config.aliasPrefix.length));
	}
	if (
		clean === "." ||
		clean === ".." ||
		clean.startsWith("./") ||
		clean.startsWith("../")
	) {
		return path.resolve(path.dirname(file), clean);
	}

	return null;
}

function isInside(parent, child) {
	return child === parent || child.startsWith(`${parent}${path.sep}`);
}

function isDirectoryPath(target) {
	try {
		return statSync(target).isDirectory();
	} catch {
		return path.extname(target) === "";
	}
}

/** Ближайший компонент — папка с index-файлом; модульный root тоже считается компонентом */
function getComponentRoot(moduleRoot, target, config) {
	let directory = isDirectoryPath(target) ? target : path.dirname(target);
	if (!isInside(moduleRoot, directory)) {
		return null;
	}

	while (isInside(moduleRoot, directory)) {
		if (existsSync(path.join(directory, config.indexFile))) {
			return directory;
		}
		if (directory === moduleRoot) {
			break;
		}
		directory = path.dirname(directory);
	}

	return null;
}

function isPrivateTask(root, target, config) {
	return privateTasksPattern(config).test(toPosix(path.relative(root, target)));
}

function isComponentRootEntry(target, componentRoot, config) {
	return (
		target === componentRoot ||
		target === path.join(componentRoot, config.indexFile)
	);
}

function checkComponentBoundary(
	root,
	file,
	target,
	diagnostics,
	sourceFile,
	node,
	config,
) {
	const sourceModule = getModuleName(root, file, config);
	const targetModule = getModuleName(root, target, config);
	if (!sourceModule || !targetModule || sourceModule !== targetModule) {
		return;
	}

	const moduleRoot = path.join(root, "src", "modules", sourceModule);
	const sourceRoot = getComponentRoot(moduleRoot, file, config);
	const targetRoot = getComponentRoot(moduleRoot, target, config);
	if (!targetRoot) {
		return;
	}

	const diagnostic = (message) =>
		diagnostics.push({
			file: relativePath(root, file),
			line: getLine(sourceFile, node),
			message,
		});

	if (isPrivateTask(root, target, config)) {
		if (sourceRoot !== targetRoot) {
			diagnostic(
				`Приватный task «${relativePath(root, target)}» нельзя импортировать снаружи его компонента. Используйте публичные tasks/ или вынесите на общий уровень.`,
			);
		}
		return;
	}

	if (!sourceRoot || targetRoot === sourceRoot) {
		return;
	}

	// Свой компонент, его предки и потомки доступны целиком
	if (isInside(sourceRoot, targetRoot) || isInside(targetRoot, sourceRoot)) {
		return;
	}

	const targetParent = path.dirname(targetRoot);
	const isSibling = path.dirname(sourceRoot) === targetParent;
	const parentIsComponent = existsSync(path.join(targetParent, config.indexFile));

	if (
		(isSibling || !parentIsComponent) &&
		isComponentRootEntry(target, targetRoot, config)
	) {
		return;
	}

	diagnostic(
		`Импорт заходит внутрь компонента «${relativePath(root, targetRoot)}». Используйте его ${config.indexFile} или вынесите общее на уровень выше.`,
	);
}

export function checkModuleIsolation(
	root,
	startPath = "src",
	config = DEFAULT_CONFIG,
) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (!SOURCE_EXTENSIONS.has(path.extname(file))) {
			continue;
		}

		const sourceFile = parseSourceFile(file);
		const sourceModule = getModuleName(root, file, config);

		for (const reference of getModuleReferences(sourceFile)) {
			const target = resolveSpecifier(root, file, reference.specifier, config);
			if (!target) {
				continue;
			}

			const targetModule = getModuleName(root, target, config);

			if (sourceModule && targetModule && sourceModule !== targetModule) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: `Модуль «${sourceModule}» импортирует «${targetModule}» из соседнего модуля. Общее выносите в shared/core/storages, композицию — в app.`,
				});
				continue;
			}

			if (!sourceModule && targetModule) {
				if (isPrivateTask(root, target, config)) {
					diagnostics.push({
						file: relativePath(root, file),
						line: getLine(sourceFile, reference.node),
						message: `Приватный task «${relativePath(root, target)}» нельзя импортировать снаружи модуля. Используйте публичные tasks/ или app-level task.`,
					});
				}
				continue;
			}

			if (!sourceModule || !targetModule) {
				continue;
			}

			checkComponentBoundary(
				root,
				file,
				target,
				diagnostics,
				sourceFile,
				reference.node,
				config,
			);
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "module-isolation", checkModuleIsolation, "src");
