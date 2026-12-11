import {
	parseCheckArguments,
	printDiagnostics,
	uniqueDiagnostics,
} from "./lib/common.js";
import { checkChildInternals } from "./rules/child-internals.js";
import { checkComponentStructure } from "./rules/component-structure.js";
import { checkFileLength } from "./rules/file-length.js";
import { checkFolderNames } from "./rules/folder-names.js";
import { checkImportGroups } from "./rules/import-groups.js";
import { checkImportPaths } from "./rules/import-paths.js";
import { checkImports } from "./rules/imports.js";
import { checkLibs } from "./rules/libs.js";
import { checkLogicStructure } from "./rules/logic-structure.js";
import { checkPageIsolation } from "./rules/page-isolation.js";
import { checkPresenter } from "./rules/presenter.js";
import { checkPresenterHandlers } from "./rules/presenter-handlers.js";
import { checkTasks } from "./rules/tasks.js";
import { checkViewTasks } from "./rules/view-tasks.js";

const checks = [
	["folder-names", checkFolderNames],
	["component-structure", checkComponentStructure],
	["child-internals", checkChildInternals],
	["logic-structure", checkLogicStructure],
	["file-length", checkFileLength],
	["presenter", checkPresenter],
	["presenter-handlers", checkPresenterHandlers],
	["tasks", checkTasks],
	["view-tasks", checkViewTasks],
	["page-isolation", checkPageIsolation],
	["libs", checkLibs],
	["imports", checkImports],
	["import-paths", checkImportPaths],
	["import-groups", checkImportGroups],
];

const { root, targets } = parseCheckArguments();
let errorCount = 0;

for (const [name, check] of checks) {
	const diagnostics = uniqueDiagnostics(
		targets.length > 0
			? targets.flatMap((target) => check(root, target))
			: check(root),
	);
	printDiagnostics(root, name, diagnostics);
	errorCount += diagnostics.length;
}

if (errorCount > 0) {
	console.error(`Архитектурные проверки: ошибок — ${errorCount}.`);
	process.exitCode = 1;
}
