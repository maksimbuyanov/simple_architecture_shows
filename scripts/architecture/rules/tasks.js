import path from "node:path";

import {
	DEFAULT_START_PATH,
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
	walkAst,
} from "../lib/common.js";

const TASK_FILE = /(?:^|\/)(?:logic\/)?tasks\//;
const PRESENTER_IMPORT = /(?:^|\/)(?:usePresenter|presenter)(?:\/|$)/;
const VIEW_IMPORT = /(?:^|\/)index(?:\/|$)/;

/**
 * Временное исключение до внедрения инверсии зависимостей:
 * отправка уведомлений — побочный эффект task, а не UI.
 * После появления порта уведомлений импорт снова нужно запретить.
 */
const ALLOWED_EFFECT_IMPORTS = new Set(["@mantine/notifications"]);

function isReactImport(specifier) {
	if (ALLOWED_EFFECT_IMPORTS.has(specifier)) {
		return false;
	}

	return (
		specifier === "react" ||
		specifier.startsWith("react/") ||
		specifier === "react-dom" ||
		specifier.startsWith("react-dom/") ||
		specifier.startsWith("@mantine/")
	);
}

export function checkTasks(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		const relative = relativePath(root, file);
		if (!TASK_FILE.test(relative)) {
			continue;
		}

		if (![".ts", ".js"].includes(path.extname(file))) {
			diagnostics.push({
				file: relative,
				message: "Task должен быть обычной JS/TS-функцией без JSX.",
			});
			continue;
		}

		const sourceFile = parseSourceFile(file);
		for (const reference of getModuleReferences(sourceFile)) {
			let message;
			if (isReactImport(reference.specifier)) {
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

runCheck(import.meta.url, "tasks", checkTasks);
