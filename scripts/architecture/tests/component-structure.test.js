import assert from "node:assert/strict";
import test from "node:test";

import { checkComponentStructure } from "../rules/component-structure.js";
import { createProject, writeFixture } from "./fixtures.js";

test("component-structure: разрешает index.tsx, main.tsx и legacy core", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/my-component/index.tsx",
		"export function MyComponent() { return <div />; }",
	);
	writeFixture(root, "src/main.tsx", "export {}; ");
	writeFixture(root, "src/core/LegacyComponent.tsx");

	assert.deepEqual(checkComponentStructure(root, "src"), []);
});

test("component-structure: требует index.tsx для каждого TSX-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/my-component/MyComponent.tsx");
	writeFixture(root, "src/modules/my-component/usePresenter.tsx");

	assert.deepEqual(
		checkComponentStructure(root).map((diagnostic) => diagnostic.file),
		[
			"src/modules/my-component/MyComponent.tsx",
			"src/modules/my-component/usePresenter.tsx",
		],
	);
});

test("component-structure: запрещает несколько компонентов в одной папке", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/parent/index.tsx",
		`export function Parent() { return <Child />; }\nfunction Child() { return <div />; }`,
	);

	const diagnostics = checkComponentStructure(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 2);
	assert.match(diagnostics[0].message, /Child/);
});
