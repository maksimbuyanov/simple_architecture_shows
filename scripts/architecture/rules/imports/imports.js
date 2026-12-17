import path from "node:path";

import {
	DEFAULT_START_PATH,
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../../lib/common.js";

const FILE_EXTENSIONS = new Set([
	".ts",
	".tsx",
	".js",
	".jsx",
	".mts",
	".cts",
	".mjs",
	".cjs",
	".json",
	".css",
	".scss",
	".sass",
	".less",
]);

function isLocalImport(specifier) {
	return specifier.startsWith(".") || specifier.startsWith("~/");
}

export function checkImports(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];
	for (const file of getSourceFiles(root, startPath)) {
		if (path.extname(file) === ".css") {
			continue;
		}
		const sourceFile = parseSourceFile(file);
		for (const reference of getModuleReferences(sourceFile)) {
			if (!isLocalImport(reference.specifier)) {
				continue;
			}

			const cleanSpecifier = reference.specifier.split(/[?#]/, 1)[0];
			const extension = path.extname(cleanSpecifier);
			let message;
			if (FILE_EXTENSIONS.has(extension)) {
				message = `Локальный импорт должен быть без расширения файла: "${reference.specifier}".`;
			} else if (/(?:^|\/)index$/.test(cleanSpecifier)) {
				message = `Компонент нужно импортировать по папке, без "/index": "${reference.specifier}".`;
			}

			if (message) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message,
				});
			}
		}
	}
	return diagnostics;
}

runCheck(import.meta.url, "imports", checkImports);
