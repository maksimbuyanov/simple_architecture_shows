import assert from "node:assert/strict";
import test from "node:test";

import { checkLogicStructure } from "../rules/logic-structure.js";
import { createProject, writeFixture } from "./fixtures.js";

test("logic-structure: разрешает презентеры внутри logic", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/first/logic/presenter.ts");
	writeFixture(root, "src/pages/second/logic/usePresenter.ts");

	assert.deepEqual(checkLogicStructure(root), []);
});

test("logic-structure: запрещает презентеры в старых или неверных местах", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/first/presenter.ts");
	writeFixture(root, "src/pages/second/usePresenter.ts");
	writeFixture(root, "src/pages/third/logic/presenter.tsx");

	assert.deepEqual(
		checkLogicStructure(root).map((diagnostic) => diagnostic.file),
		[
			"src/pages/first/presenter.ts",
			"src/pages/second/usePresenter.ts",
			"src/pages/third/logic/presenter.tsx",
		],
	);
});
