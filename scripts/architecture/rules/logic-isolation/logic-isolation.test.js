import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkLogicIsolation } from "./logic-isolation.js";

function writeDemoPage(root) {
	writeFixture(root, "src/pages/demo/index.tsx");
	writeFixture(root, "src/pages/demo/logic/usePresenter.ts");
}

test("logic-isolation: разрешает index компонента импортировать свой logic относительным путём", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/index.tsx",
		`import { usePresenter } from "./logic/usePresenter";`,
	);

	assert.deepEqual(checkLogicIsolation(root), []);
});

test("logic-isolation: разрешает импорты внутри того же logic", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/logic/usePresenter.ts",
		`import { doTask } from "./tasks/do";`,
	);
	writeFixture(root, "src/pages/demo/logic/tasks/do.ts");

	assert.deepEqual(checkLogicIsolation(root), []);
});

test("logic-isolation: запрещает alias-импорт logic из index компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/index.tsx",
		`import { usePresenter } from "~/pages/demo/logic/usePresenter";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /только относительным путём/);
});

test("logic-isolation: запрещает другим слоям компонента импортировать его logic", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/save.ts",
		`import { usePresenter } from "../logic/usePresenter";`,
	);
	writeFixture(
		root,
		"src/pages/demo/components/child/index.tsx",
		`import { usePresenter } from "../../logic/usePresenter";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.file),
		[
			"src/pages/demo/components/child/index.tsx",
			"src/pages/demo/tasks/save.ts",
		],
	);
	assert.match(diagnostics[0].message, /приватный logic/);
});

test("logic-isolation: запрещает одному logic импортировать logic другого компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(root, "src/pages/demo/components/child/index.tsx");
	writeFixture(
		root,
		"src/pages/demo/components/child/logic/helper.ts",
		`export const helper = 1;`,
	);
	writeFixture(
		root,
		"src/pages/demo/logic/usePresenter.ts",
		`import { helper } from "~/pages/demo/components/child/logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /components[\\/]child/);
});

test("logic-isolation: запрещает импорт logic извне компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/app/App.tsx",
		`import { usePresenter } from "~/pages/demo/logic/usePresenter";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /pages[\\/]demo/);
});

test("logic-isolation: проверяет динамический импорт", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/pages/demo/tasks/save.ts",
		`const load = () => import("../logic/usePresenter");`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
});

test("logic-isolation: не проверяет общий логический слой без index компонента", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/logic/useFeatureFlags.ts");
	writeFixture(
		root,
		"src/app/App.tsx",
		`import { useFeatureFlags } from "~/logic/useFeatureFlags";`,
	);

	assert.deepEqual(checkLogicIsolation(root), []);
});
