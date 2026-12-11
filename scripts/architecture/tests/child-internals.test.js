import assert from "node:assert/strict";
import test from "node:test";

import {
	checkChildInternals,
	DEFAULT_CONFIG,
} from "../rules/child-internals.js";
import { createProject, writeFixture } from "./fixtures.js";

function writeDemoPage(root) {
	writeFixture(root, "src/pages/demo/index.tsx");
	writeFixture(root, "src/pages/demo/components/child/index.tsx");
}

test("child-internals: разрешает публичный вход дочернего компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/some-task.ts",
		`import { Child } from "../components/child";
import { local } from "../logic/helper";
import { state } from "../storages/state";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: запрещает импорт внутренностей дочернего компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/some-task.ts",
		`import { helper } from "../components/child/logic/helper";
import { task } from "../components/child/tasks/save";
import { state } from "../components/child/storages/state";
import { format } from "../components/child/utils/format";
import type { Props } from "../components/child/types";
import { grandchild } from "../components/child/components/grandchild";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3, 4, 5, 6],
	);
	assert.match(diagnostics[0].message, /дочернего компонента/);
	assert.match(diagnostics[0].message, /components[\\/]child/);
});

test("child-internals: проверяет динамические импорты", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/some-task.ts",
		`const load = () => import("../components/child/logic/helper");`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: правило работает на каждом уровне вложенности", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/components/child/components/grandchild/index.tsx",
	);
	writeFixture(
		root,
		"src/pages/demo/components/child/tasks/child-task.ts",
		`import { helper } from "../components/grandchild/logic/helper";
import { publicApi } from "../components/grandchild";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: запрещает alias-импорт во внутренности дочернего компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/some-task.ts",
		`import { helper } from "~/pages/demo/components/child/logic/helper";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /дочернего компонента/);
});

test("child-internals: проверяет источники вне компонентов", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/app/App.tsx",
		`import { helper } from "~/pages/demo/components/child/logic/helper";
import { Child } from "~/pages/demo/components/child";
import { save } from "~/pages/demo/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: принимает настраиваемое имя index-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/demo/index.js");
	writeFixture(root, "src/pages/demo/components/child/index.js");
	writeFixture(
		root,
		"src/pages/demo/tasks/some-task.js",
		`import { helper } from "../components/child/logic/helper";`,
	);

	const diagnostics = checkChildInternals(root, "src", {
		...DEFAULT_CONFIG,
		indexFile: "index.js",
	});

	assert.equal(diagnostics.length, 1);
});
