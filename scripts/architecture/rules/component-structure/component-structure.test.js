import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkComponentStructure } from "./component-structure.js";

test("component-structure: разрешает index.tsx, main.tsx и legacy core", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/my-component/index.tsx",
		"export function MyComponent() { return <div />; }",
	);
	writeFixture(root, "src/main.tsx", "export {}; ");
	writeFixture(root, "src/core/LegacyComponent.tsx");

	assert.deepEqual(checkComponentStructure(root, "src"), []);
});

test("component-structure: требует index.tsx для каждого TSX-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/my-component/MyComponent.tsx");
	writeFixture(root, "src/routes/my-component/usePresenter.tsx");

	assert.deepEqual(
		checkComponentStructure(root).map((diagnostic) => diagnostic.file),
		[
			"src/routes/my-component/MyComponent.tsx",
			"src/routes/my-component/usePresenter.tsx",
		],
	);
});

test("component-structure: запрещает несколько компонентов в одной папке", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/parent/index.tsx",
		`export function Parent() { return <Child />; }\nfunction Child() { return <div />; }`,
	);

	const diagnostics = checkComponentStructure(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 2);
	assert.match(diagnostics[0].message, /Child/);
});
