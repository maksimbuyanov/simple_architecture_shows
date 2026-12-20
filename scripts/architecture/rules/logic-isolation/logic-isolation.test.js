import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkLogicIsolation } from "./logic-isolation.js";

function writeDemoPage(root) {
	writeFixture(root, "src/routes/demo/index.tsx");
	writeFixture(root, "src/routes/demo/logic/usePresenter.ts");
}

function writeChild(root, name = "child") {
	writeFixture(root, `src/routes/demo/components/${name}/index.tsx`);
	writeFixture(
		root,
		`src/routes/demo/components/${name}/logic/helper.ts`,
		`export const helper = 1;`,
	);
}

test("logic-isolation: разрешает компоненту импортировать свой logic относительным путём", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/index.tsx",
		`import { helper } from "./logic/helper";`,
	);

	assert.deepEqual(checkLogicIsolation(root), []);
});

test("logic-isolation: разрешает странице импортировать свой logic относительным путём", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		`import { usePresenter } from "./logic/usePresenter";`,
	);

	assert.deepEqual(checkLogicIsolation(root), []);
});

test("logic-isolation: запрещает компонентам страницы импортировать logic страницы", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/index.tsx",
		`import { usePresenter } from "../../logic/usePresenter";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.file),
		["src/routes/demo/components/child/index.tsx"],
	);
	assert.match(diagnostics[0].message, /приватный logic/);
});

test("logic-isolation: разрешает импорты внутри того же logic", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/logic/helper.ts",
		`import { doTask } from "./tasks/do";`,
	);
	writeFixture(root, "src/routes/demo/components/child/logic/tasks/do.ts");

	assert.deepEqual(checkLogicIsolation(root), []);
});

test("logic-isolation: запрещает alias-импорт logic из index компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/index.tsx",
		`import { helper } from "~/routes/demo/components/child/logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /только относительным путём/);
});

test("logic-isolation: запрещает другим слоям компонента импортировать его logic", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/tasks/save.ts",
		`import { helper } from "../logic/helper";`,
	);
	writeFixture(
		root,
		"src/routes/demo/components/child/components/grandchild/index.tsx",
		`import { helper } from "../../logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.file),
		[
			"src/routes/demo/components/child/components/grandchild/index.tsx",
			"src/routes/demo/components/child/tasks/save.ts",
		],
	);
	assert.match(diagnostics[0].message, /приватный logic/);
});

test("logic-isolation: запрещает одному logic импортировать logic другого компонента", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root, "first");
	writeChild(root, "second");
	writeFixture(
		root,
		"src/routes/demo/components/first/logic/helper.ts",
		`import { helper } from "~/routes/demo/components/second/logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /components[\\/]second/);
});

test("logic-isolation: запрещает импорт logic компонента извне", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/app/App.tsx",
		`import { helper } from "~/routes/demo/components/child/logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(
		diagnostics[0].message,
		/routes[\\/]demo[\\/]components[\\/]child/,
	);
});

test("logic-isolation: проверяет динамический импорт", (t) => {
	const root = createProject(t);
	writeDemoPage(root);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/tasks/save.ts",
		`const load = () => import("../logic/helper");`,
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

test("logic-isolation: делает logic приватным для любого компонента с index", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/features/search/index.tsx");
	writeFixture(root, "src/features/search/logic/helper.ts");
	writeFixture(root, "src/features/search/components/child/index.tsx");
	writeFixture(
		root,
		"src/features/search/components/child/index.tsx",
		`import { helper } from "../../logic/helper";`,
	);

	const diagnostics = checkLogicIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /features[\\/]search/);
});
