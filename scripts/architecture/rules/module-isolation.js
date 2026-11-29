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
const ALIAS_PREFIX = "~/";
const MODULES_PREFIX = "src/modules/";
const INDEX_FILE = "index.tsx";
const PRIVATE_TASKS = /(?:^|\/)logic\/tasks(?:\/|$)/;

/** Модуль = первый сегмент пути после src/modules */
export function getModuleName(root, target) {
	const relative = toPosix(path.relative(root, target));
	if (!relative.startsWith(MODULES_PREFIX)) {
		return null;
	}

	const [name] = relative.slice(MODULES_PREFIX.length).split("/");
	return name || null;
}

function resolveSpecifier(root, file, specifier) {
	const clean = specifier.split(/[?#]/, 1)[0];

	if (clean === "~") {
		return path.join(root, "src");
	}
	if (clean.startsWith(ALIAS_PREFIX)) {
		return path.resolve(root, "src", clean.slice(ALIAS_PREFIX.length));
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

/** Ближайший компонент — папка с index.tsx; модульный root тоже считается компонентом */
function getComponentRoot(moduleRoot, target) {
	let directory = isDirectoryPath(target) ? target : path.dirname(target);
	if (!isInside(moduleRoot, directory)) {
		return null;
	}

	while (isInside(moduleRoot, directory)) {
		if (existsSync(path.join(directory, INDEX_FILE))) {
			return directory;
		}
		if (directory === moduleRoot) {
			break;
		}
		directory = path.dirname(directory);
	}

	return null;
}

function isPrivateTask(root, target) {
	return PRIVATE_TASKS.test(toPosix(path.relative(root, target)));
}

function isComponentRootEntry(target, componentRoot) {
	return (
		target === componentRoot ||
		target === path.join(componentRoot, INDEX_FILE)
	);
}

function checkComponentBoundary(root, file, target, diagnostics, sourceFile, node) {
	const sourceModule = getModuleName(root, file);
	const targetModule = getModuleName(root, target);
	if (!sourceModule || !targetModule || sourceModule !== targetModule) {
		return;
	}

	const moduleRoot = path.join(root, "src", "modules", sourceModule);
	const sourceRoot = getComponentRoot(moduleRoot, file);
	const targetRoot = getComponentRoot(moduleRoot, target);
	if (!targetRoot) {
		return;
	}

	const diagnostic = (message) =>
		diagnostics.push({
			file: relativePath(root, file),
			line: getLine(sourceFile, node),
			message,
		});

	if (isPrivateTask(root, target)) {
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
	const parentIsComponent = existsSync(path.join(targetParent, INDEX_FILE));

	if ((isSibling || !parentIsComponent) && isComponentRootEntry(target, targetRoot)) {
		return;
	}

	diagnostic(
		`Импорт заходит внутрь компонента «${relativePath(root, targetRoot)}». Используйте его index.tsx или вынесите общее на уровень выше.`,
	);
}

export function checkModuleIsolation(root, startPath = "src") {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (!SOURCE_EXTENSIONS.has(path.extname(file))) {
			continue;
		}

		const sourceFile = parseSourceFile(file);
		const sourceModule = getModuleName(root, file);

		for (const reference of getModuleReferences(sourceFile)) {
			const target = resolveSpecifier(root, file, reference.specifier);
			if (!target) {
				continue;
			}

			const targetModule = getModuleName(root, target);

			if (sourceModule && targetModule && sourceModule !== targetModule) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: `Модуль «${sourceModule}» импортирует «${targetModule}» из соседнего модуля. Общее выносите в shared/core/storages, композицию — в app.`,
				});
				continue;
			}

			if (!sourceModule && targetModule) {
				if (isPrivateTask(root, target)) {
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
			);
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "module-isolation", checkModuleIsolation, "src");
