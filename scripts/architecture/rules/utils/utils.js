import { existsSync } from "node:fs";
import path from "node:path";

import {
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../../lib/common.js";

const DEFAULT_START_PATH = "src";
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

/**
 * Конфиг правила utils. Значения по умолчанию описывают этот проект;
 * при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Имя папки с утилитами. */
	utilsDirName: "utils",
	/** Папка, внутри которой лежат приватные утилиты презентера. */
	logicDirName: "logic",
	/** Имя файла-входа компонента: по нему определяется общий уровень utils. */
	indexFile: "index.tsx",
	/** Имена файлов-свалок, запрещённых в проекте. */
	dumpFileNames: ["utils"],
	/** Префикс алиаса для абсолютных импортов. */
	aliasPrefix: "~/",
	/** Корень слоя libs: оттуда утилитам импортировать можно. */
	libsRoot: "src/libs",
	/** Имена файлов с типами/константами, которые можно импортировать как значения. */
	constantFileNames: ["types", "constants", "defaults"],
});

function isTestPath(relative) {
	return (
		/(?:^|\/)__test__(?:\/|$)/.test(relative) ||
		/\.(?:test|spec)\.[cm]?[jt]sx?$/.test(relative)
	);
}

function getBaseName(file) {
	return path.basename(file, path.extname(file));
}

function isInside(parent, target) {
	return target === parent || target.startsWith(`${parent}${path.sep}`);
}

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
 * Общие utils компонента (на уровне index) доступны ему и потомкам, поэтому
 * им разрешено зависеть от tasks/storages и внешних пакетов. Ограничения
 * импорта действуют для приватных logic/utils и глобального src/utils.
 */
function isSharedComponentUtils(file, root, config) {
	const componentRoot = findComponentRoot(path.dirname(file), root, config);
	if (!componentRoot) {
		return false;
	}
	const relative = path.relative(componentRoot, file).split(path.sep);
	return relative[0] === config.utilsDirName;
}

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

function resolveLocalTarget(root, file, specifier, config) {
	const clean = specifier.split(/[?#]/, 1)[0];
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

function isTypeOnlyReference(reference) {
	const node = reference.node;
	if (!node) {
		return false;
	}
	if (node.type === "ImportDeclaration") {
		if (node.importKind === "type" || node.importKind === "typeof") {
			return true;
		}
		return (
			node.specifiers.length > 0 &&
			node.specifiers.every(
				(specifier) =>
					specifier.importKind === "type" || specifier.importKind === "typeof",
			)
		);
	}
	if (
		node.type === "ExportNamedDeclaration" ||
		node.type === "ExportAllDeclaration"
	) {
		if (node.exportKind === "type") {
			return true;
		}
		return (
			Boolean(node.specifiers?.length) &&
			node.specifiers.every((specifier) => specifier.exportKind === "type")
		);
	}
	return false;
}

function getImportViolation(root, file, reference, config) {
	if (isTypeOnlyReference(reference)) {
		return null;
	}

	const { specifier } = reference;
	const target = isLocalSpecifier(specifier, config)
		? resolveLocalTarget(root, file, specifier, config)
		: null;
	const targetSegments = target ? relativePath(root, target).split("/") : [];
	const targetRelative = target ? relativePath(root, target) : null;

	if (targetSegments.includes("tasks")) {
		return `Утилита не должна импортировать task: «${specifier}». Передайте зависимость аргументом.`;
	}
	if (targetSegments.includes("storages")) {
		return `Утилита не должна импортировать store: «${specifier}». Передайте зависимость аргументом.`;
	}

	if (
		target &&
		(targetSegments.includes(config.utilsDirName) ||
			targetRelative === config.libsRoot ||
			targetRelative?.startsWith(`${config.libsRoot}/`) ||
			config.constantFileNames.includes(getBaseName(target)))
	) {
		return null;
	}

	return `Утилита может импортировать только другие утилиты, типы, константы и libs: импорт «${specifier}» запрещён.`;
}

function collectFunctionNames(declaration, sourceFile) {
	const functions = [];

	if (declaration?.type === "FunctionDeclaration" && declaration.id) {
		functions.push({
			name: declaration.id.name,
			line: getLine(sourceFile, declaration),
		});
	}

	if (declaration?.type === "VariableDeclaration") {
		for (const variable of declaration.declarations) {
			if (
				variable.id.type === "Identifier" &&
				["ArrowFunctionExpression", "FunctionExpression"].includes(
					variable.init?.type,
				)
			) {
				functions.push({
					name: variable.id.name,
					line: getLine(sourceFile, variable),
				});
			}
		}
	}

	return functions;
}

/**
 * Возвращает только локальные функции, которые экспортируются из файла.
 * Реэкспорты из других файлов не считаются объявлениями утилит этого файла.
 */
export function getExportedFunctions(sourceFile) {
	const topLevel = new Map();

	for (const statement of sourceFile.program.body) {
		const declaration = [
			"ExportNamedDeclaration",
			"ExportDefaultDeclaration",
		].includes(statement.type)
			? statement.declaration
			: statement;
		for (const fn of collectFunctionNames(declaration, sourceFile)) {
			topLevel.set(fn.name, fn.line);
		}
	}

	const exported = new Map();

	for (const statement of sourceFile.program.body) {
		if (statement.type === "ExportNamedDeclaration") {
			if (statement.source) {
				continue;
			}

			for (const fn of collectFunctionNames(
				statement.declaration,
				sourceFile,
			)) {
				exported.set(fn.name, fn.line);
			}

			for (const specifier of statement.specifiers) {
				if (
					specifier.type === "ExportSpecifier" &&
					specifier.local?.type === "Identifier" &&
					topLevel.has(specifier.local.name)
				) {
					exported.set(
						specifier.local.name,
						topLevel.get(specifier.local.name),
					);
				}
			}
			continue;
		}

		if (statement.type !== "ExportDefaultDeclaration") {
			continue;
		}

		const declaration = statement.declaration;
		for (const fn of collectFunctionNames(declaration, sourceFile)) {
			exported.set(fn.name, fn.line);
		}
		if (declaration?.type === "Identifier" && topLevel.has(declaration.name)) {
			exported.set(declaration.name, topLevel.get(declaration.name));
		}
	}

	return [...exported.entries()].map(([name, line]) => ({ name, line }));
}

function diagnostic(file, message, line) {
	return line ? { file, line, message } : { file, message };
}

export function checkUtils(
	root,
	startPath = DEFAULT_START_PATH,
	overrides = {},
) {
	const config = { ...DEFAULT_CONFIG, ...overrides };
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (!SOURCE_EXTENSIONS.has(path.extname(file))) {
			continue;
		}

		const relative = relativePath(root, file);
		if (isTestPath(relative)) {
			continue;
		}

		const baseName = getBaseName(file);
		if (config.dumpFileNames.includes(baseName)) {
			diagnostics.push(
				diagnostic(
					relative,
					"Не храните утилиты в файле utils.*: разложите функции по файлам с осмысленными именами.",
				),
			);
		}

		const segments = relative.split("/");
		const utilsIndexes = segments
			.map((segment, index) => (segment === config.utilsDirName ? index : -1))
			.filter((index) => index !== -1);

		const insideUtils = utilsIndexes.some(
			(index) => index < segments.length - 1,
		);
		if (!insideUtils) {
			continue;
		}

		const sourceFile = parseSourceFile(file);
		if (!isSharedComponentUtils(file, root, config)) {
			for (const reference of getModuleReferences(sourceFile)) {
				const message = getImportViolation(root, file, reference, config);
				if (message) {
					diagnostics.push(
						diagnostic(relative, message, getLine(sourceFile, reference.node)),
					);
				}
			}
		}

		if (baseName === "index") {
			continue;
		}

		const functions = getExportedFunctions(sourceFile);

		if (functions.length === 1 && functions[0].name !== baseName) {
			diagnostics.push(
				diagnostic(
					relative,
					`Файл с одной утилитарной функцией должен называться её именем: "${functions[0].name}" вместо "${baseName}".`,
					functions[0].line,
				),
			);
		}

		if (functions.length > 1 && functions.some((fn) => fn.name === baseName)) {
			diagnostics.push(
				diagnostic(
					relative,
					"Файл назван как одна из экспортируемых функций, но содержит несколько. Назовите файл по домену или разложите функции по отдельным файлам.",
					functions.find((fn) => fn.name === baseName)?.line,
				),
			);
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "utils", checkUtils, DEFAULT_START_PATH);
