import assert from "node:assert/strict";
import test from "node:test";

import { checkLogicStructure } from "../rules/logic-structure.js";
import { createProject, writeFixture } from "./fixtures.js";

test("logic-structure: разрешает презентеры внутри logic", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/first/logic/presenter.ts");
	writeFixture(root, "src/modules/second/logic/usePresenter.ts");

	assert.deepEqual(checkLogicStructure(root), []);
});

test("logic-structure: запрещает презентеры в старых или неверных местах", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/first/presenter.ts");
	writeFixture(root, "src/modules/second/usePresenter.ts");
	writeFixture(root, "src/modules/third/logic/presenter.tsx");

	assert.deepEqual(
		checkLogicStructure(root).map((diagnostic) => diagnostic.file),
		[
			"src/modules/first/presenter.ts",
			"src/modules/second/usePresenter.ts",
			"src/modules/third/logic/presenter.tsx",
		],
	);
});
