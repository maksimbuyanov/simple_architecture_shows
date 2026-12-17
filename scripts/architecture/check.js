import {
	parseCheckArguments,
	printDiagnostics,
	uniqueDiagnostics,
} from "./lib/common.js";
import { checkChildInternals } from "./rules/child-internals/child-internals.js";
import { checkComponentStructure } from "./rules/component-structure/component-structure.js";
import { checkFileLength } from "./rules/file-length/file-length.js";
import { checkFolderNames } from "./rules/folder-names/folder-names.js";
import { checkImportGroups } from "./rules/import-groups/import-groups.js";
import { checkImportPaths } from "./rules/import-paths/import-paths.js";
import { checkImports } from "./rules/imports/imports.js";
import { checkLibs } from "./rules/libs/libs.js";
import { checkLogicIsolation } from "./rules/logic-isolation/logic-isolation.js";
import { checkLogicStructure } from "./rules/logic-structure/logic-structure.js";
import { checkPageIsolation } from "./rules/page-isolation/page-isolation.js";
import { checkPresenter } from "./rules/presenter/presenter.js";
import { checkPresenterHandlers } from "./rules/presenter-handlers/presenter-handlers.js";
import { checkTasks } from "./rules/tasks/tasks.js";
import { checkUtils } from "./rules/utils/utils.js";
import { checkViewTasks } from "./rules/view-tasks/view-tasks.js";

const checks = [
	["folder-names", checkFolderNames],
	["component-structure", checkComponentStructure],
	["child-internals", checkChildInternals],
	["logic-structure", checkLogicStructure],
	["logic-isolation", checkLogicIsolation],
	["file-length", checkFileLength],
	["presenter", checkPresenter],
	["presenter-handlers", checkPresenterHandlers],
	["tasks", checkTasks],
	["view-tasks", checkViewTasks],
	["page-isolation", checkPageIsolation],
	["libs", checkLibs],
	["utils", checkUtils],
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
