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

const TASK_IMPORT = /(?:^|\/)(?:logic\/)?tasks(?:\/|$)/;

export function checkViewTasks(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];
	const viewFiles = getSourceFiles(root, startPath).filter(
		(file) => path.basename(file) === "index.tsx",
	);

	for (const file of viewFiles) {
		const sourceFile = parseSourceFile(file);
		for (const reference of getModuleReferences(sourceFile)) {
			if (TASK_IMPORT.test(reference.specifier)) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: "Task можно вызывать только из презентера, не из View.",
				});
			}
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "view-tasks", checkViewTasks);
