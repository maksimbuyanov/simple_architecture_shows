import assert from "node:assert/strict";
import test from "node:test";

import { checkImports } from "../rules/imports.js";
import { createProject, writeFixture } from "./fixtures.js";

test("imports: разрешает пакеты и локальные импорты по папке", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/my-component/index.tsx",
		`import "@mantine/core/styles.css";
import { helper } from "~/shared/utils/helper";
import { Child } from "./child-component";
export { helper } from "~/shared/utils/helper";`,
	);

	assert.deepEqual(checkImports(root), []);
});

test("imports: запрещает расширения и явный index в локальных импортах", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/my-component/index.tsx",
		`import type { Props } from "./types.ts";
import { Child } from "./child/index";
export { config } from "~/shared/config.json";
const load = () => import("~/shared/utils/helper.js");`,
	);

	const diagnostics = checkImports(root);
	assert.equal(diagnostics.length, 4);
	assert.deepEqual(
		diagnostics.map((diagnostic) => diagnostic.line),
		[1, 2, 3, 4],
	);
	assert.match(diagnostics[0].message, /без расширения/);
	assert.match(diagnostics[1].message, /по папке/);
});

test("imports: проверяет require и игнорирует CSS-файлы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/legacy.ts",
		'const child = require("./child/index");',
	);
	writeFixture(root, "src/modules/index.css", '@import "./theme.css";');

	const diagnostics = checkImports(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].file, "src/modules/legacy.ts");
});
