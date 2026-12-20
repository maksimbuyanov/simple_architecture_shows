import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkFolderNames } from "./folder-names.js";

test("folder-names: разрешает kebab-case на всех уровнях", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/my-feature/my-component/index.tsx");

	assert.deepEqual(checkFolderNames(root), []);
});

test("folder-names: разрешает папку __test__", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/my-feature/__test__/my-feature.test.ts");

	assert.deepEqual(checkFolderNames(root), []);
});

test("folder-names: сообщает о каждой папке не в kebab-case", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/BadFeature/index.tsx");
	writeFixture(root, "src/routes/good-feature/bad_folder/index.tsx");
	writeFixture(root, "src/routes/another-feature/-bad/index.tsx");

	assert.deepEqual(
		checkFolderNames(root).map((diagnostic) => diagnostic.file),
		[
			"src/routes/BadFeature",
			"src/routes/another-feature/-bad",
			"src/routes/good-feature/bad_folder",
		],
	);
});
