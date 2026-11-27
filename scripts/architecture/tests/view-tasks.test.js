import assert from "node:assert/strict";
import test from "node:test";

import { checkViewTasks } from "../rules/view-tasks.js";
import { createProject, writeFixture } from "./fixtures.js";

test("view-tasks: разрешает View импортировать презентер", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/search/index.tsx",
		'import { usePresenter } from "./logic/usePresenter"; export { usePresenter };',
	);
	writeFixture(
		root,
		"src/modules/search/logic/usePresenter.ts",
		'import { searchShows } from "./tasks/search-shows"; export { searchShows };',
	);

	assert.deepEqual(checkViewTasks(root), []);
});

test("view-tasks: запрещает статический и динамический импорт task во View", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/search/index.tsx",
		`import { searchShows } from "./logic/tasks/search-shows";
const applyFilters = () => import("./tasks/apply-filters");`,
	);

	const diagnostics = checkViewTasks(root);
	assert.equal(diagnostics.length, 2);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2],
	);
});
