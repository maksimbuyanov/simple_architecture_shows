import assert from "node:assert/strict";
import test from "node:test";

import { checkFolderNames } from "../rules/folder-names.js";
import { createProject, writeFixture } from "./fixtures.js";

test("folder-names: разрешает kebab-case на всех уровнях", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/my-feature/my-component/index.tsx");

	assert.deepEqual(checkFolderNames(root), []);
});

test("folder-names: разрешает папку __test__", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/my-feature/__test__/my-feature.test.ts");

	assert.deepEqual(checkFolderNames(root), []);
});

test("folder-names: сообщает о каждой папке не в kebab-case", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/BadFeature/index.tsx");
	writeFixture(root, "src/modules/good-feature/bad_folder/index.tsx");
	writeFixture(root, "src/modules/another-feature/-bad/index.tsx");

	assert.deepEqual(
		checkFolderNames(root).map((diagnostic) => diagnostic.file),
		[
			"src/modules/BadFeature",
			"src/modules/another-feature/-bad",
			"src/modules/good-feature/bad_folder",
		],
	);
});
