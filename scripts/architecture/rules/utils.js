import path from "node:path";

import {
	getLine,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../lib/common.js";

const DEFAULT_START_PATH = "src";
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

/**
 * Конфиг правила utils. Значения по умолчанию описывают этот проект;
 * при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Корень страниц относительно корня проекта. */
	pagesRoot: "src/pages",
	/** Имя папки с утилитами. */
	utilsDirName: "utils",
	/** Папка, внутри которой лежат утилиты презентера. */
	logicDirName: "logic",
	/** Имена файлов-свалок, запрещённых в проекте. */
	dumpFileNames: ["utils"],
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
	const pagesPrefix = `${config.pagesRoot}/`;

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

		if (relative.startsWith(pagesPrefix)) {
			for (const index of utilsIndexes) {
				if (segments[index - 1] !== config.logicDirName) {
					diagnostics.push(
						diagnostic(
							relative,
							`Папка "${config.utilsDirName}" внутри страницы должна находиться в "${config.logicDirName}": утилиты презентера лежат в logic/utils.`,
						),
					);
				}
			}
		}

		const insideUtils = utilsIndexes.some(
			(index) => index < segments.length - 1,
		);
		if (!insideUtils || baseName === "index") {
			continue;
		}

		const sourceFile = parseSourceFile(file);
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
