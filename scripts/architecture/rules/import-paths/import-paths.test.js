import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkImportPaths } from "./import-paths.js";

test("import-paths: разрешает текущую, соседнюю папку, вглубь и алиас выше", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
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
		"src/routes/demo/logic/tasks/task.ts",
		`import { a } from "../../storages/shows";
export { b } from "../../../tasks/other";
const load = () => import("../../../../shared/api");
const req = require("../../storages/config");`,
	);

	const diagnostics = checkImportPaths(
		root,
		"src/routes/demo/logic/tasks/task.ts",
	);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3, 4],
	);
	assert.match(diagnostics[0].message, /алиас "~"/);
	assert.match(diagnostics[0].message, /~\/routes\/demo\/storages\/shows/);
	assert.match(diagnostics[1].message, /~\/routes\/tasks\/other/);
	assert.match(diagnostics[2].message, /~\/shared\/api/);
	assert.match(diagnostics[3].message, /~\/routes\/demo\/storages\/config/);
});

test("import-paths: требует относительный путь для алиаса в текущую или соседнюю папку", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/logic/usePresenter.ts",
		`import { types } from "~/routes/demo/logic/types";
import { helper } from "~/routes/demo/helper";
import { x } from "~/routes/demo/logic/helpers/x";`,
	);

	const diagnostics = checkImportPaths(
		root,
		"src/routes/demo/logic/usePresenter.ts",
	);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3],
	);
	assert.match(
		diagnostics[0].message,
		/замените "~\/routes\/demo\/logic\/types" на "\.\/types"/,
	);
	assert.match(diagnostics[1].message, /на "\.\.\/helper"/);
	assert.match(diagnostics[2].message, /на "\.\/helpers\/x"/);
});

test("import-paths: проверяет конкретные файлы или их список", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/logic/tasks/task.ts",
		'import { x } from "../../storages/shows";',
	);
	writeFixture(
		root,
		"src/routes/demo/logic/other.ts",
		'import { y } from "../../../shared/api";',
	);
	writeFixture(root, "src/routes/demo/index.tsx", 'import "./helper";');

	assert.deepEqual(
		checkImportPaths(root, "src/routes/demo/logic/tasks/task.ts").map(
			(diagnostic) => diagnostic.file,
		),
		["src/routes/demo/logic/tasks/task.ts"],
	);
	assert.deepEqual(
		checkImportPaths(root, [
			"src/routes/demo/logic/tasks/task.ts",
			"src/routes/demo/logic/other.ts",
		]).map((diagnostic) => diagnostic.file),
		["src/routes/demo/logic/tasks/task.ts", "src/routes/demo/logic/other.ts"],
	);
	assert.deepEqual(
		checkImportPaths(root, "src/routes/demo").map(
			(diagnostic) => diagnostic.file,
		),
		["src/routes/demo/logic/other.ts", "src/routes/demo/logic/tasks/task.ts"],
	);
});

test("import-paths: игнорирует пакеты и CSS-файлы, но проверяет CSS-импорты", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		`import "@mantine/core/styles.css";
import "./styles.css";`,
	);
	writeFixture(
		root,
		"src/routes/demo/index.css",
		'@import "../../../shared/theme.css";',
	);

	assert.deepEqual(checkImportPaths(root), []);
});

test("import-paths: запрещает локальные импорты за пределы src", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/demo/index.tsx",
		'import { x } from "~/../outside";',
	);
	writeFixture(root, "src/main.tsx", 'import { y } from "../outside";');

	const diagnostics = checkImportPaths(root);
	assert.equal(diagnostics.length, 2);
	assert.match(diagnostics[0].message, /за пределы src/);
	assert.match(diagnostics[1].message, /внутрь src/);
});

test("За пределами src только backend-client может импортировать контракт", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/libs/backend-client/types.ts",
		`import "../../../backend/contract/entities";
import "../../../backend/service/auth-service";`);
	writeFixture(root, "src/features/session/index.ts",
		'import "../../../backend/contract/entities";');
	const issues = checkImportPaths(root);
	assert.equal(issues.length, 2);
	assert.deepEqual(issues.map((issue) => issue.line).sort(), [1, 2]);
});
