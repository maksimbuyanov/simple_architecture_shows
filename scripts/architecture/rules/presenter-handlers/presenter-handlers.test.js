import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkPresenterHandlers } from "./presenter-handlers.js";

test("presenter-handlers: разрешает onSomeAction, handleSomeAction и данные", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/search/logic/usePresenter.ts",
		`export function usePresenter() {
	const onSelect = () => {};
	return {
		value: "ready",
		count: 1,
		onChange: () => {},
		handleSubmit() {},
		onSelect,
	};
}`,
	);

	assert.deepEqual(checkPresenterHandlers(root), []);
});

test("presenter-handlers: запрещает функции с неподходящими именами", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/search/logic/presenter.ts",
		`export function presenter() {
	const reset = () => {};
	return {
		reset,
		apply: () => {},
	};
}`,
	);

	const diagnostics = checkPresenterHandlers(root);
	assert.equal(diagnostics.length, 2);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[4, 5],
	);
	assert.match(diagnostics[0].message, /reset/);
	assert.match(diagnostics[1].message, /apply/);
});
