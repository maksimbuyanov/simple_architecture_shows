import { relativePath } from "../../lib/common.js";
import { checkChildInternals } from "../child-internals/child-internals.js";
import { checkLogicIsolation } from "../logic-isolation/logic-isolation.js";
import { checkPresenter } from "../presenter/presenter.js";
import { checkPresenterHandlers } from "../presenter-handlers/presenter-handlers.js";
import { checkTasks } from "../tasks/tasks.js";
import { checkUtils } from "../utils/utils.js";
import { checkViewTasks } from "../view-tasks/view-tasks.js";
import { checkPlacement } from "./consumers.js";
import { checkPagePaths, checkPageRoots } from "./page-imports.js";

export const fileRules = {
	"page-isolation": ({ root }, { file, crossPageLines }) =>
		crossPageLines.map((line) => ({
			file: relativePath(root, file),
			line,
			message: "Импорт из соседней страницы запрещён.",
		})),
	"page-roots": checkPageRoots,
	"import-paths": checkPagePaths,
	"child-internals": ({ root }, input) =>
		checkChildInternals(root, input.file, undefined, input),
	"logic-isolation": ({ root }, input) =>
		checkLogicIsolation(root, input.file, undefined, input),
	utils: ({ root }, input) => checkUtils(root, input.file, undefined, input),
	tasks: ({ root }, input) => checkTasks(root, input.file, input),
	"presenter-handlers": ({ root }, input) =>
		checkPresenterHandlers(root, input.file, input),
	presenter: ({ root }, input) => checkPresenter(root, input.file, input),
	"view-tasks": ({ root }, input) => checkViewTasks(root, input.file, input),
};

export const finalRules = {
	"component-placement": checkPlacement,
};
