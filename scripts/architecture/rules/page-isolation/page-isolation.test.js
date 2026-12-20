import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkPageIsolation, DEFAULT_CONFIG } from "./page-isolation.js";

test("page-isolation: разрешает импорты внутри страницы, shared, core и контракта", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/catalog/index.tsx",
		`import { local } from "./local";
import { task } from "~/routes/catalog/tasks/save";
import { shared } from "~/shared/utils";
import { core } from "~/core/registry";
import { Entity } from "~/backend/contract/entities";
import { external } from "react";`,
	);

	assert.deepEqual(checkPageIsolation(root), []);
});

test("page-isolation: запрещает alias-импорты соседней страницы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/catalog/index.tsx",
		`import { session } from "~/routes/auth/storages/session";
import { menu } from "~/routes/auth/user-menu";
export { logout } from "~/routes/auth/logic/tasks/logout";`,
	);

	const diagnostics = checkPageIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(diagnostics[0].message, /catalog/);
	assert.match(diagnostics[0].message, /auth/);
});

test("page-isolation: запрещает относительные и динамические импорты соседней страницы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/catalog/logic/usePresenter.ts",
		`import { user } from "../../auth/storages/session";
const menu = () => import("../../auth/user-menu");`,
	);

	const diagnostics = checkPageIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2],
	);
});

test("page-isolation: не считает страницей путь без имени или выше src/routes", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/catalog/index.tsx",
		`import { something } from "~/routes";
import { app } from "~/app/router";`,
	);

	assert.deepEqual(checkPageIsolation(root), []);
});

test("page-isolation: разрешает публичные компоненты и своего родителя/потомка", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/demo/index.tsx");
	writeFixture(root, "src/routes/demo/components/table-component/index.tsx");
	writeFixture(
		root,
		"src/routes/demo/components/some-component/index.tsx",
		`import { Table } from "../table-component";
import { Child } from "./child";
import { usePresenter } from "./logic/usePresenter";`,
	);
	writeFixture(
		root,
		"src/routes/demo/components/some-component/logic/usePresenter.ts",
	);
	writeFixture(
		root,
		"src/routes/demo/components/some-component/child/index.tsx",
	);

	assert.deepEqual(checkPageIsolation(root), []);
});

test("page-isolation: запрещает заходить внутрь соседнего компонента", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/demo/index.tsx");
	writeFixture(root, "src/routes/demo/components/other-component/index.tsx");
	writeFixture(root, "src/routes/demo/components/other-component/types.ts");
	writeFixture(
		root,
		"src/routes/demo/components/other-component/colored-button/index.tsx",
	);
	writeFixture(
		root,
		"src/routes/demo/components/other-component/logic/tasks/do.ts",
	);
	writeFixture(
		root,
		"src/routes/demo/components/some-component/index.tsx",
		`import { ColoredButton } from "../other-component/colored-button";
import { types } from "../other-component/types";
import { doTask } from "../other-component/logic/tasks/do";`,
	);

	const diagnostics = checkPageIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(diagnostics[0].message, /внутрь компонента/);
	assert.match(diagnostics[2].message, /Приватный task/);
});

test("page-isolation: запрещает app импортировать приватный task страницы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/app/logic/useAppData.ts",
		`import { secret } from "~/routes/demo/logic/tasks/secret";`,
	);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		`import { secret } from "./logic/tasks/secret";`,
	);
	writeFixture(root, "src/routes/demo/logic/tasks/secret.ts");

	const diagnostics = checkPageIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].file, "src/app/logic/useAppData.ts");
	assert.match(diagnostics[0].message, /Приватный task/);
});

test("page-isolation: принимает настраиваемый корень страниц", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/features/a/index.tsx",
		`import { b } from "~/features/b";`,
	);
	writeFixture(root, "src/features/b/index.tsx");

	const diagnostics = checkPageIsolation(root, "src", {
		...DEFAULT_CONFIG,
		routesRoot: "src/features",
	});

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /Страница «a» импортирует «b»/);
});

test("page-isolation: принимает настраиваемое имя index-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/routes/demo/index.js");
	writeFixture(root, "src/routes/demo/components/other-component/index.js");
	writeFixture(root, "src/routes/demo/components/other-component/types.js");
	writeFixture(
		root,
		"src/routes/demo/components/some-component/index.js",
		`import { types } from "../other-component/types.js";`,
	);

	const diagnostics = checkPageIsolation(root, "src", {
		...DEFAULT_CONFIG,
		indexFile: "index.js",
	});

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутрь компонента/);
});
