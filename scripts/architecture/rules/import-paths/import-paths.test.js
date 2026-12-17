import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkImportPaths } from "./import-paths.js";

test("import-paths: разрешает текущую, соседнюю папку, вглубь и алиас выше", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/index.tsx",
		`import { helper } from "./helper";
import { presenter } from "./logic/usePresenter";
import { other } from "../other";
import { shared } from "~/shared/utils";
import { core } from "~/core/registry";`,
	);

	assert.deepEqual(checkImportPaths(root), []);
});

test("import-paths: требует алиас для относительного импорта выше соседней папки", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/logic/tasks/task.ts",
		`import { a } from "../../storages/shows";
export { b } from "../../../tasks/other";
const load = () => import("../../../../shared/api");
const req = require("../../storages/config");`,
	);

	const diagnostics = checkImportPaths(
		root,
		"src/pages/demo/logic/tasks/task.ts",
	);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3, 4],
	);
	assert.match(diagnostics[0].message, /алиас "~"/);
	assert.match(diagnostics[0].message, /~\/pages\/demo\/storages\/shows/);
	assert.match(diagnostics[1].message, /~\/pages\/tasks\/other/);
	assert.match(diagnostics[2].message, /~\/shared\/api/);
	assert.match(diagnostics[3].message, /~\/pages\/demo\/storages\/config/);
});

test("import-paths: требует относительный путь для алиаса в текущую или соседнюю папку", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/logic/usePresenter.ts",
		`import { types } from "~/pages/demo/logic/types";
import { helper } from "~/pages/demo/helper";
import { x } from "~/pages/demo/logic/helpers/x";`,
	);

	const diagnostics = checkImportPaths(
		root,
		"src/pages/demo/logic/usePresenter.ts",
	);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(
		diagnostics[0].message,
		/замените "~\/pages\/demo\/logic\/types" на "\.\/types"/,
	);
	assert.match(diagnostics[1].message, /на "\.\.\/helper"/);
	assert.match(diagnostics[2].message, /на "\.\/helpers\/x"/);
});

test("import-paths: проверяет конкретные файлы или их список", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/logic/tasks/task.ts",
		'import { x } from "../../storages/shows";',
	);
	writeFixture(
		root,
		"src/pages/demo/logic/other.ts",
		'import { y } from "../../../shared/api";',
	);
	writeFixture(root, "src/pages/demo/index.tsx", 'import "./helper";');

	assert.deepEqual(
		checkImportPaths(root, "src/pages/demo/logic/tasks/task.ts").map(
			(diagnostic) => diagnostic.file,
		),
		["src/pages/demo/logic/tasks/task.ts"],
	);
	assert.deepEqual(
		checkImportPaths(root, [
			"src/pages/demo/logic/tasks/task.ts",
			"src/pages/demo/logic/other.ts",
		]).map((diagnostic) => diagnostic.file),
		["src/pages/demo/logic/tasks/task.ts", "src/pages/demo/logic/other.ts"],
	);
	assert.deepEqual(
		checkImportPaths(root, "src/pages/demo").map(
			(diagnostic) => diagnostic.file,
		),
		["src/pages/demo/logic/other.ts", "src/pages/demo/logic/tasks/task.ts"],
	);
});

test("import-paths: игнорирует пакеты и CSS-файлы, но проверяет CSS-импорты", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/index.tsx",
		`import "@mantine/core/styles.css";
import "./styles.css";`,
	);
	writeFixture(
		root,
		"src/pages/demo/index.css",
		'@import "../../../shared/theme.css";',
	);

	assert.deepEqual(checkImportPaths(root), []);
});

test("import-paths: запрещает локальные импорты за пределы src", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/demo/index.tsx",
		'import { x } from "~/../outside";',
	);
	writeFixture(root, "src/main.tsx", 'import { y } from "../outside";');

	const diagnostics = checkImportPaths(root);
	assert.equal(diagnostics.length, 2);
	assert.match(diagnostics[0].message, /за пределы src/);
	assert.match(diagnostics[1].message, /внутрь src/);
});
