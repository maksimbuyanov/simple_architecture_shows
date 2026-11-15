import { parseCheckArguments, printDiagnostics } from "./lib/common.js";
import { checkComponentStructure } from "./rules/component-structure.js";
import { checkFileLength } from "./rules/file-length.js";
import { checkFolderNames } from "./rules/folder-names.js";
import { checkImports } from "./rules/imports.js";
import { checkLogicStructure } from "./rules/logic-structure.js";
import { checkPresenter } from "./rules/presenter.js";
import { checkPresenterHandlers } from "./rules/presenter-handlers.js";
import { checkTasks } from "./rules/tasks.js";
import { checkViewTasks } from "./rules/view-tasks.js";

const checks = [
	["folder-names", checkFolderNames],
	["component-structure", checkComponentStructure],
	["logic-structure", checkLogicStructure],
	["file-length", checkFileLength],
	["presenter", checkPresenter],
	["presenter-handlers", checkPresenterHandlers],
	["tasks", checkTasks],
	["view-tasks", checkViewTasks],
	["imports", checkImports],
];

const { root, startPath } = parseCheckArguments();
let errorCount = 0;

for (const [name, check] of checks) {
	const diagnostics = check(root, startPath);
	printDiagnostics(root, name, diagnostics);
	errorCount += diagnostics.length;
}

if (errorCount > 0) {
	console.error(`Архитектурные проверки: ошибок — ${errorCount}.`);
	process.exitCode = 1;
}
