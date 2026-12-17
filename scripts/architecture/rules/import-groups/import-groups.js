import { readFileSync } from "node:fs";
import path from "node:path";

import {
	getLine,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../../lib/common.js";

const DEFAULT_START_PATH = "src";
const GROUP_ORDER = ["external", "alias", "relative"];
const GROUP_LABELS = {
	external: "внешние библиотеки",
	alias: 'алиас "~"',
	relative: "относительные пути",
};

export function getImportGroup(specifier) {
	if (specifier === "~" || specifier.startsWith("~/")) {
		return "alias";
	}
	if (
		specifier === "." ||
		specifier === ".." ||
		specifier.startsWith("./") ||
		specifier.startsWith("../")
	) {
		return "relative";
	}
	return "external";
}

function getImportRuns(sourceFile) {
	const runs = [];
	let current = [];

	for (const statement of sourceFile.program.body) {
		if (statement.type === "ImportDeclaration") {
			current.push(statement);
			continue;
		}
		if (current.length > 0) {
			runs.push(current);
			current = [];
		}
	}

	if (current.length > 0) {
		runs.push(current);
	}
	return runs;
}

function countBlankLines(text, afterLine, beforeLine) {
	const lines = text.split("\n");
	let count = 0;
	for (let line = afterLine; line < beforeLine - 1; line += 1) {
		if (lines[line]?.trim() === "") {
			count += 1;
		}
	}
	return count;
}

function describeGroups(previous, current) {
	return `${GROUP_LABELS[previous]} → ${GROUP_LABELS[current]}`;
}

export function checkImportGroups(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (path.extname(file) === ".css") {
			continue;
		}

		const text = readFileSync(file, "utf8");
		const sourceFile = parseSourceFile(file);

		for (const run of getImportRuns(sourceFile)) {
			for (let index = 1; index < run.length; index += 1) {
				const previous = run[index - 1];
				const current = run[index];
				const previousGroup = getImportGroup(previous.source.value);
				const currentGroup = getImportGroup(current.source.value);
				const blankLines = countBlankLines(
					text,
					previous.loc.end.line,
					current.loc.start.line,
				);
				const line = getLine(sourceFile, current);
				let message;

				if (
					GROUP_ORDER.indexOf(currentGroup) < GROUP_ORDER.indexOf(previousGroup)
				) {
					message = `Импорты должны идти в порядке: ${GROUP_ORDER.map((group) => GROUP_LABELS[group]).join(" → ")}.`;
				} else if (previousGroup === currentGroup) {
					if (blankLines > 0) {
						message =
							"Импорты одной группы не должны разделяться пустыми строками.";
					}
				} else if (blankLines !== 1) {
					message = `Между группами импортов (${describeGroups(previousGroup, currentGroup)}) должна быть ровно одна пустая строка.`;
				}

				if (message) {
					diagnostics.push({
						file: relativePath(root, file),
						line,
						message,
					});
				}
			}
		}
	}

	return diagnostics;
}

runCheck(
	import.meta.url,
	"import-groups",
	checkImportGroups,
	DEFAULT_START_PATH,
);
