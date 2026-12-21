import path from "node:path";

import {
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
	walkAst,
} from "../../lib/common.js";

const TASK_FILE = /(?:^|\/)(?:logic\/)?tasks\//;
const PRESENTER_IMPORT = /(?:^|\/)(?:usePresenter|presenter)(?:\/|$)/;
const VIEW_IMPORT = /(?:^|\/)index(?:\/|$)/;

function isUiImport(specifier) {
	return (
		specifier === "react" ||
		specifier.startsWith("react/") ||
		specifier === "react-dom" ||
		specifier.startsWith("react-dom/") ||
		specifier.startsWith("@mantine/")
	);
}

export function checkTasks(root, startPath = "src", input) {
	const diagnostics = [];

	for (const file of input ? [input.file] : getSourceFiles(root, startPath)) {
		const relative = relativePath(root, file);
		if (
			!TASK_FILE.test(relative) ||
			/(?:^|\/)__test__(?:\/|$)/.test(relative)
		) {
			continue;
		}

		if (![".ts", ".js"].includes(path.extname(file))) {
			diagnostics.push({
				file: relative,
				message: "Task должен быть обычной JS/TS-функцией без JSX.",
			});
			continue;
		}

		const sourceFile = input?.ast ?? parseSourceFile(file);
		for (const reference of input?.references ??
			getModuleReferences(sourceFile)) {
			let message;
			if (isUiImport(reference.specifier)) {
				message = "Task не должен зависеть от React или UI-библиотек.";
			} else if (PRESENTER_IMPORT.test(reference.specifier)) {
				message = "Task не должен импортировать презентер.";
			} else if (VIEW_IMPORT.test(reference.specifier)) {
				message = "Task не должен импортировать View.";
			}

			if (message) {
				diagnostics.push({
					file: relative,
					line: getLine(sourceFile, reference.node),
					message,
				});
			}
		}

		walkAst(sourceFile, (node) => {
			if (node.type === "ThrowStatement") {
				diagnostics.push({
					file: relative,
					line: getLine(sourceFile, node),
					message:
						"Task должен обработать ошибку и вернуть её явно, а не выбрасывать наружу.",
				});
			}
		});
	}

	return diagnostics;
}

runCheck(import.meta.url, "tasks", checkTasks, "src");
