import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkChildInternals, DEFAULT_CONFIG } from "./child-internals.js";

function writePage(root) {
	writeFixture(root, "src/routes/demo/index.tsx");
}

function writeChild(root) {
	writePage(root);
	writeFixture(root, "src/routes/demo/components/child/index.tsx");
}

test("child-internals: разрешает публичный вход дочернего компонента", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.ts",
		`import { Child } from "../components/child";
import { local } from "../logic/helper";
import { state } from "../storages/state";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: запрещает импорт внутренностей компонента", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/components/child/components/grandchild/index.tsx",
	);
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.ts",
		`import { task } from "../components/child/tasks/save";
import { state } from "../components/child/storages/state";
import { format } from "../components/child/utils/format";
import type { Props } from "../components/child/types";
import { grandchild } from "../components/child/components/grandchild";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3, 4, 5],
	);
	assert.match(diagnostics[0].message, /внутренности компонента/);
	assert.match(diagnostics[0].message, /components[\\/]child/);
});

test("child-internals: не проверяет logic — это зона logic-isolation", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.ts",
		`import { helper } from "../components/child/logic/helper";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: проверяет динамические импорты", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.ts",
		`const load = () => import("../components/child/tasks/save");`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: правило работает на каждом уровне вложенности", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/components/child/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/components/child/components/grandchild/index.tsx",
	);
	writeFixture(
		root,
		"src/routes/demo/components/child/tasks/child-task.ts",
		`import { task } from "../components/grandchild/tasks/save";
import { grandchild } from "../components/grandchild";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: запрещает alias-импорт во внутренности компонента", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.ts",
		`import { task } from "~/routes/demo/components/child/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутренности компонента/);
});

test("child-internals: проверяет источники вне компонентов", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/app/App.tsx",
		`import { task } from "~/routes/demo/components/child/tasks/save";
import { Child } from "~/routes/demo/components/child";
import { save } from "~/routes/demo/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1],
	);
});

test("child-internals: принимает настраиваемое имя index-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/demo/index.js");
	writeFixture(root, "src/routes/demo/components/child/index.js");
	writeFixture(
		root,
		"src/routes/demo/tasks/some-task.js",
		`import { task } from "../components/child/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root, "src", {
		...DEFAULT_CONFIG,
		indexFile: "index.js",
	});

	assert.equal(diagnostics.length, 1);
});

test("child-internals: разрешает импорт соседнего компонента", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/child2/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { Child2 } from "../child2";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: запрещает импорт родительского компонента", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { Page } from "../index";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /недоступен/);
});

test("child-internals: запрещает импорт внутренностей соседнего компонента", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/child2/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { task } from "../child2/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутренности компонента/);
});

test("child-internals: потомок может импортировать components/ предка", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/components/reusable/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/components/child-button/index.tsx",
		`import { Reusable } from "../../../components/reusable";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: потомок не импортирует UI-компонент дяди", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/child2/index.tsx");
	writeFixture(root, "src/routes/demo/components/reusable/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/components/child-button/index.tsx",
		`import { Child2 } from "../../../child2";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /недоступен/);
});

test("child-internals: потомок может импортировать utils/tasks/storages предка", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { helper } from "../utils/helper";
import { save } from "../tasks/save";
import { state } from "../storages/state";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: родитель не импортирует общие папки дочернего компонента", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		`import { helper } from "./child/utils/helper";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутренности компонента/);
});

test("child-internals: переиспользуемый компонент не импортирует UI-соседа", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/components/reusable/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/components/reusable/index.tsx",
		`import { Child } from "../../child";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /переиспользуем/);
});

test("child-internals: не проверяет тестовые файлы", (t) => {
	const root = createProject(t);
	writeChild(root);
	writeFixture(
		root,
		"src/routes/demo/child/__test__/some.test.ts",
		`import { secret } from "~/routes/demo/secret";`,
	);

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: запрещает импорт внутренностей компонента из components/ предка", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(root, "src/routes/demo/child/index.tsx");
	writeFixture(root, "src/routes/demo/components/reusable/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { task } from "../components/reusable/tasks/save";`,
	);

	const diagnostics = checkChildInternals(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутренности компонента/);
});

test("child-internals: полная разрешённая матрица примера из стандарта", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		`import { Child } from "./child";
import { Child2 } from "./child2";
import { Reusable } from "./components/reusable";`,
	);
	writeFixture(
		root,
		"src/routes/demo/child/index.tsx",
		`import { Child2 } from "../child2";
import { Reusable } from "../components/reusable";
import { ChildButton } from "./components/child-button";`,
	);
	writeFixture(
		root,
		"src/routes/demo/child/components/child-button/index.tsx",
		`import { Reusable } from "../../../components/reusable";`,
	);
	writeFixture(
		root,
		"src/routes/demo/child2/index.tsx",
		`import { Child } from "../child";
import { Child2Helper } from "./child2-helper";
import { Reusable } from "../components/reusable";`,
	);
	writeFixture(
		root,
		"src/routes/demo/child2/child2-helper/index.tsx",
		`import { Reusable } from "../../components/reusable";`,
	);
	writeFixture(root, "src/routes/demo/components/reusable/index.tsx");

	assert.deepEqual(checkChildInternals(root), []);
});

test("child-internals: переиспользуемый может импортировать другого переиспользуемого", (t) => {
	const root = createProject(t);
	writePage(root);
	writeFixture(
		root,
		"src/routes/demo/components/reusable-a/index.tsx",
		`import { ReusableB } from "../reusable-b";`,
	);
	writeFixture(root, "src/routes/demo/components/reusable-b/index.tsx");

	assert.deepEqual(checkChildInternals(root), []);
});
