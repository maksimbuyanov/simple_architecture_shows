import { readFileSync } from "node:fs";

import {
	DEFAULT_START_PATH,
	getSourceFiles,
	relativePath,
	runCheck,
} from "../../lib/common.js";

export const MAX_FILE_LINES = 120;

export function countLines(text) {
	if (text.length === 0) {
		return 0;
	}
	const lines = text.split(/\r\n|\r|\n/);
	return lines.at(-1) === "" ? lines.length - 1 : lines.length;
}

export function checkFileLength(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];
	for (const file of getSourceFiles(root, startPath)) {
		const relative = relativePath(root, file);
		if (/(?:^|\/)__test__(?:\/|$)/.test(relative)) {
			continue;
		}
		const lineCount = countLines(readFileSync(file, "utf8"));
		if (lineCount > MAX_FILE_LINES) {
			diagnostics.push({
				file: relativePath(root, file),
				line: MAX_FILE_LINES + 1,
				message: `Файл содержит ${lineCount} строк; максимум — ${MAX_FILE_LINES}.`,
			});
		}
	}
	return diagnostics;
}

runCheck(import.meta.url, "file-length", checkFileLength);
