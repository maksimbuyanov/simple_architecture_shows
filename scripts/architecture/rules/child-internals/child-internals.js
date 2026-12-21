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
 * Конфиг правила доступа между компонентами. Значения по умолчанию
 * описывают этот проект; при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Имя файла-входа компонента. */
	indexFile: "index.tsx",
	/** Имя папки с приватной логикой компонента. */
	logicDirName: "logic",
	/** Папки, общие для компонента и всех его потомков. */
	sharedFolders: ["components", "utils", "tasks", "storages", "storage"],
	/** Папка переиспользуемых компонентов на уровне компонента. */
	componentsDirName: "components",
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

function isTestPath(relative) {
	return (
		/(?:^|\/)__test__(?:\/|$)/.test(relative) ||
		/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(relative)
	);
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

function findComponentOf(target, root, config) {
	return findComponentRoot(
		isDirectory(target) ? target : path.dirname(target),
		root,
		config,
	);
}

function findParentComponent(component, root, config) {
	return findComponentRoot(path.dirname(component), root, config);
}

function getAncestors(component, root, config) {
	const ancestors = [];
	let current = component;

	while (current) {
		ancestors.push(current);
		current = findParentComponent(current, root, config);
	}

	return ancestors;
}

function isAncestorOrSelf(ancestor, component, root, config) {
	return getAncestors(component, root, config).includes(ancestor);
}

function isReusable(component, root, config) {
	const parent = findParentComponent(component, root, config);
	if (!parent) {
		return false;
	}
	const relative = path.relative(parent, component).split(path.sep);
	return relative[0] === config.componentsDirName;
}

function isPublicEntry(target, component, config) {
	return (
		target === component ||
		target === path.join(component, config.indexFile) ||
		target === path.join(component, "index")
	);
}

/** Цель лежит внутри общей папки компонента (но не внутри вложенного компонента). */
function isInSharedFolder(component, target, config) {
	if (!isInside(component, target)) {
		return false;
	}
	const relative = path.relative(component, target).split(path.sep);
	return relative.length > 1 && config.sharedFolders.includes(relative[0]);
}

function isInLogic(component, target, config) {
	if (!isInside(component, target)) {
		return false;
	}
	const relative = path.relative(component, target).split(path.sep);
	return relative[0] === config.logicDirName;
}

/**
 * Самый верхний дочерний компонент на пути от текущего компонента к цели.
 * Используется для источников вне компонентов: приложение импортирует
 * страницу через её публичный index.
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

function internalDiagnostic(root, file, line, targetComponent, config) {
	return {
		file: relativePath(root, file),
		line,
		message: `Импорт во внутренности компонента «${relativePath(
			root,
			targetComponent,
		)}» запрещён: доступен только его публичный ${config.indexFile}.`,
	};
}

function inaccessibleDiagnostic(root, file, line, sourceRoot, targetComponent) {
	return {
		file: relativePath(root, file),
		line,
		message: `Компонент «${relativePath(
			root,
			targetComponent,
		)}» недоступен из «${relativePath(
			root,
			sourceRoot,
		)}»: разрешены прямые дочерние и соседние компоненты, а также общие components/utils/tasks/storages предков.`,
	};
}

function reusableSiblingDiagnostic(
	root,
	file,
	line,
	sourceRoot,
	targetComponent,
) {
	return {
		file: relativePath(root, file),
		line,
		message: `Компонент «${relativePath(
			root,
			targetComponent,
		)}» недоступен из переиспользуемого «${relativePath(
			root,
			sourceRoot,
		)}»: переиспользуемые компоненты импортируют только другие переиспользуемые.`,
	};
}

function checkComponentImport(root, file, line, sourceRoot, target, config) {
	const targetComponent = findComponentOf(target, root, config);
	if (!targetComponent || targetComponent === sourceRoot) {
		return null;
	}

	// Приватность logic проверяет отдельное правило logic-isolation.
	if (isInLogic(targetComponent, target, config)) {
		return null;
	}

	const sourceParent = findParentComponent(sourceRoot, root, config);
	const targetParent = findParentComponent(targetComponent, root, config);

	if (isPublicEntry(target, targetComponent, config)) {
		const isDirectChild = targetParent === sourceRoot;
		const isSibling = targetParent === sourceParent;

		if (isDirectChild) {
			return null;
		}

		if (isSibling) {
			if (
				isReusable(sourceRoot, root, config) &&
				!isReusable(targetComponent, root, config)
			) {
				return reusableSiblingDiagnostic(
					root,
					file,
					line,
					sourceRoot,
					targetComponent,
				);
			}
			return null;
		}

		if (
			targetParent &&
			isAncestorOrSelf(targetParent, sourceRoot, root, config) &&
			isInSharedFolder(targetParent, targetComponent, config)
		) {
			return null;
		}

		return inaccessibleDiagnostic(
			root,
			file,
			line,
			sourceRoot,
			targetComponent,
		);
	}

	if (
		isAncestorOrSelf(targetComponent, sourceRoot, root, config) &&
		isInSharedFolder(targetComponent, target, config)
	) {
		return null;
	}

	return internalDiagnostic(root, file, line, targetComponent, config);
}

export function checkChildInternals(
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

		const relative = relativePath(root, file);
		if (isTestPath(relative)) {
			continue;
		}

		const sourceRoot = findComponentRoot(path.dirname(file), root, config);
		const sourceFile = input?.ast ?? parseSourceFile(file);

		for (const reference of input?.references ??
			getModuleReferences(sourceFile)) {
			if (!isLocalSpecifier(reference.specifier, config)) {
				continue;
			}

			const target = resolveTarget(root, file, reference.specifier, config);
			const line = getLine(sourceFile, reference.node);

			if (!sourceRoot) {
				const boundaryRoot = findBoundaryRoot(null, target, root, config);
				if (
					!boundaryRoot ||
					isPublicEntry(target, boundaryRoot, config) ||
					isInLogic(boundaryRoot, target, config)
				) {
					continue;
				}

				diagnostics.push(
					internalDiagnostic(root, file, line, boundaryRoot, config),
				);
				continue;
			}

			const diagnostic = checkComponentImport(
				root,
				file,
				line,
				sourceRoot,
				target,
				config,
			);
			if (diagnostic) {
				diagnostics.push(diagnostic);
			}
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "child-internals", checkChildInternals, "src");
