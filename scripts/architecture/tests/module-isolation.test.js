import assert from "node:assert/strict";
import test from "node:test";

import {
	checkModuleIsolation,
	DEFAULT_CONFIG,
} from "../rules/module-isolation.js";
import { createProject, writeFixture } from "./fixtures.js";

test("module-isolation: разрешает импорты внутри модуля, shared, core и контракта", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/catalog/index.tsx",
		`import { local } from "./local";
import { task } from "~/modules/catalog/tasks/save";
import { shared } from "~/shared/utils";
import { core } from "~/core/registry";
import { Entity } from "~/backend/contract/entities";
import { external } from "react";`,
	);

	assert.deepEqual(checkModuleIsolation(root), []);
});

test("module-isolation: запрещает alias-импорты соседнего модуля", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/catalog/index.tsx",
		`import { session } from "~/modules/auth/storages/session";
import { menu } from "~/modules/auth/user-menu";
export { logout } from "~/modules/auth/logic/tasks/logout";`,
	);

	const diagnostics = checkModuleIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(diagnostics[0].message, /catalog/);
	assert.match(diagnostics[0].message, /auth/);
});

test("module-isolation: запрещает относительные и динамические импорты соседнего модуля", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/catalog/logic/usePresenter.ts",
		`import { user } from "../../auth/storages/session";
const menu = () => import("../../auth/user-menu");`,
	);

	const diagnostics = checkModuleIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2],
	);
});

test("module-isolation: не считает модулем путь без имени или выше src/modules", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/catalog/index.tsx",
		`import { something } from "~/modules";
import { app } from "~/app/router";`,
	);

	assert.deepEqual(checkModuleIsolation(root), []);
});

test("module-isolation: разрешает публичные компоненты и своего родителя/потомка", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/demo/index.tsx");
	writeFixture(root, "src/modules/demo/components/table-component/index.tsx");
	writeFixture(
		root,
		"src/modules/demo/components/some-component/index.tsx",
		`import { Table } from "../table-component";
import { Child } from "./child";
import { usePresenter } from "./logic/usePresenter";`,
	);
	writeFixture(root, "src/modules/demo/components/some-component/logic/usePresenter.ts");
	writeFixture(root, "src/modules/demo/components/some-component/child/index.tsx");

	assert.deepEqual(checkModuleIsolation(root), []);
});

test("module-isolation: запрещает заходить внутрь соседнего компонента", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/demo/index.tsx");
	writeFixture(root, "src/modules/demo/components/other-component/index.tsx");
	writeFixture(root, "src/modules/demo/components/other-component/types.ts");
	writeFixture(
		root,
		"src/modules/demo/components/other-component/colored-button/index.tsx",
	);
	writeFixture(
		root,
		"src/modules/demo/components/other-component/logic/tasks/do.ts",
	);
	writeFixture(
		root,
		"src/modules/demo/components/some-component/index.tsx",
		`import { ColoredButton } from "../other-component/colored-button";
import { types } from "../other-component/types";
import { doTask } from "../other-component/logic/tasks/do";`,
	);

	const diagnostics = checkModuleIsolation(root);

	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(diagnostics[0].message, /внутрь компонента/);
	assert.match(diagnostics[2].message, /Приватный task/);
});

test("module-isolation: запрещает app импортировать приватный task модуля", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/app/logic/useAppData.ts", `import { secret } from "~/modules/demo/logic/tasks/secret";`);
	writeFixture(root, "src/modules/demo/index.tsx", `import { secret } from "./logic/tasks/secret";`);
	writeFixture(root, "src/modules/demo/logic/tasks/secret.ts");

	const diagnostics = checkModuleIsolation(root);

	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].file, "src/app/logic/useAppData.ts");
	assert.match(diagnostics[0].message, /Приватный task/);
});

test("module-isolation: принимает настраиваемый корень модулей", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/features/a/index.tsx", `import { b } from "~/features/b";`);
	writeFixture(root, "src/features/b/index.tsx");

	const diagnostics = checkModuleIsolation(root, "src", {
		...DEFAULT_CONFIG,
		modulesRoot: "src/features",
	});

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /Модуль «a» импортирует «b»/);
});

test("module-isolation: принимает настраиваемое имя index-файла", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/modules/demo/index.js");
	writeFixture(root, "src/modules/demo/components/other-component/index.js");
	writeFixture(root, "src/modules/demo/components/other-component/types.js");
	writeFixture(
		root,
		"src/modules/demo/components/some-component/index.js",
		`import { types } from "../other-component/types.js";`,
	);

	const diagnostics = checkModuleIsolation(root, "src", {
		...DEFAULT_CONFIG,
		indexFile: "index.js",
	});

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /внутрь компонента/);
});
