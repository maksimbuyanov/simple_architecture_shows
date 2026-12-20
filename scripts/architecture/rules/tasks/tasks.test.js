import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkTasks } from "./tasks.js";

test("tasks: разрешает приватные и публичные tasks с явным результатом", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/search/logic/tasks/search-shows.ts",
		`export async function searchShows(query: string) {
	try {
		return { data: await Promise.resolve([query]), error: null };
	} catch (error) {
		return { data: null, error };
	}
}`,
	);
	writeFixture(
		root,
		"src/routes/search/tasks/apply-filters/index.ts",
		"export function applyFilters(value: string) { return { data: value, error: null }; }",
	);
	writeFixture(
		root,
		"src/routes/search/logic/usePresenter.ts",
		'import { useState } from "react"; export { useState };',
	);

	assert.deepEqual(checkTasks(root), []);
});

test("tasks: не проверяет тесты из __test__", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/search/tasks/__test__/task.test.ts",
		'import { useState } from "react"; export { useState };',
	);

	assert.deepEqual(checkTasks(root), []);
});

test("tasks: запрещает JSX, React, Mantine UI, презентер, View и throw", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/search/logic/tasks/render-task.tsx");
	writeFixture(
		root,
		"src/routes/search/logic/tasks/with-react.ts",
		'import { useState } from "react"; export { useState };',
	);
	writeFixture(
		root,
		"src/routes/search/tasks/with-presenter.ts",
		'import { presenter } from "../logic/presenter"; export { presenter };',
	);
	writeFixture(
		root,
		"src/routes/search/tasks/with-view.ts",
		'import { Search } from "../index"; export { Search };',
	);
	writeFixture(
		root,
		"src/routes/search/tasks/with-mantine-ui.ts",
		'import { Button } from "@mantine/core"; export { Button };',
	);
	writeFixture(
		root,
		"src/routes/search/tasks/with-notifications.ts",
		'import { notifications } from "@mantine/notifications"; export const notify = () => notifications.show({ title: "ok" });',
	);
	writeFixture(
		root,
		"src/routes/search/tasks/with-error.ts",
		'export function saveValue() { throw new Error("failure"); }',
	);

	const diagnostics = checkTasks(root);
	assert.equal(diagnostics.length, 7);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.file),
		[
			"src/routes/search/logic/tasks/render-task.tsx",
			"src/routes/search/logic/tasks/with-react.ts",
			"src/routes/search/tasks/with-error.ts",
			"src/routes/search/tasks/with-mantine-ui.ts",
			"src/routes/search/tasks/with-notifications.ts",
			"src/routes/search/tasks/with-presenter.ts",
			"src/routes/search/tasks/with-view.ts",
		],
	);
});
