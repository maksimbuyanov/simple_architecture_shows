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
} from "../../lib/common.js";

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

/**
 * Конфиг правила page-isolation. Значения по умолчанию описывают этот
 * проект; при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Корень страниц относительно корня проекта (без завершающего слэша). */
	routesRoot: "src/routes",
	/** Имя файла-входа компонента. */
	indexFile: "index.tsx",
	/** Префикс алиаса для абсолютных импортов. */
	aliasPrefix: "~/",
	/** Папка приватных tasks компонента — граница «компонент/tasks». */
	privateTasksDir: "logic/tasks",
	/**
	 * Разрешённые общие слои вне страниц (крос-фичевый код). Правило считает
	 * «не страницей» всё, что лежит вне routesRoot; этот список фиксирует
	 * принятые в проекте общие слои для документации и будущих проверок.
	 */
	sharedLayers: [
		"src/utils",
		"src/storages",
		"src/logic",
		"src/tasks",
		"src/libs",
	],
});

function routesPrefix(config) {
	return `${config.routesRoot}/`;
}

function privateTasksPattern(config) {
	return new RegExp(`(?:^|/)${config.privateTasksDir}(?:/|$)`);
}

/** Страница = первый сегмент пути после корня страниц */
export function getPageName(root, target, config = DEFAULT_CONFIG) {
	const prefix = routesPrefix(config);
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

/** Ближайший компонент — папка с index-файлом; корень страницы тоже считается компонентом */
function getComponentRoot(pageRoot, target, config) {
	let directory = isDirectoryPath(target) ? target : path.dirname(target);
	if (!isInside(pageRoot, directory)) {
		return null;
	}

	while (isInside(pageRoot, directory)) {
		if (existsSync(path.join(directory, config.indexFile))) {
			return directory;
		}
		if (directory === pageRoot) {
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
	const sourcePage = getPageName(root, file, config);
	const targetPage = getPageName(root, target, config);
	if (!sourcePage || !targetPage || sourcePage !== targetPage) {
		return;
	}

	const pageRoot = path.join(root, config.routesRoot, sourcePage);
	const sourceRoot = getComponentRoot(pageRoot, file, config);
	const targetRoot = getComponentRoot(pageRoot, target, config);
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
	const parentIsComponent = existsSync(
		path.join(targetParent, config.indexFile),
	);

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

export function checkPageIsolation(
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
		const sourcePage = getPageName(root, file, config);

		for (const reference of getModuleReferences(sourceFile)) {
			const target = resolveSpecifier(root, file, reference.specifier, config);
			if (!target) {
				continue;
			}

			const targetPage = getPageName(root, target, config);

			if (sourcePage && targetPage && sourcePage !== targetPage) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: `Страница «${sourcePage}» импортирует «${targetPage}» из соседней страницы. Общее выносите в utils/storages, композицию — в app.`,
				});
				continue;
			}

			if (!sourcePage && targetPage) {
				if (isPrivateTask(root, target, config)) {
					diagnostics.push({
						file: relativePath(root, file),
						line: getLine(sourceFile, reference.node),
						message: `Приватный task «${relativePath(root, target)}» нельзя импортировать снаружи страницы. Используйте публичные tasks/ или app-level task.`,
					});
				}
				continue;
			}

			if (!sourcePage || !targetPage) {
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

runCheck(import.meta.url, "page-isolation", checkPageIsolation, "src");
