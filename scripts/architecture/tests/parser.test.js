import assert from "node:assert/strict";
import test from "node:test";

import { checkImports } from "../rules/imports/imports.js";
import { createProject, writeFixture } from "./fixtures.js";

test("parser: разбирает декораторы и accessor", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/search/storages/state.ts",
		`function observable(value: unknown) {
	return value;
}

export class State {
	@observable
	accessor count = 0;
}`,
	);

	assert.deepEqual(checkImports(root), []);
});
