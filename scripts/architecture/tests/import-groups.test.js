import assert from "node:assert/strict";
import test from "node:test";

import { checkImportGroups } from "../rules/import-groups.js";
import { createProject, writeFixture } from "./fixtures.js";

test("import-groups: разрешает порядок внешние → ~ → относительные", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { useEffect } from "react";
import { Button } from "@mantine/core";

import { helper } from "~/shared/helper";

import { local } from "./local";`,
	);

	assert.deepEqual(checkImportGroups(root), []);
});

test("import-groups: требует пустую строку между группами", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { useEffect } from "react";
import { helper } from "~/shared/helper";

import { local } from "./local";`,
	);

	const diagnostics = checkImportGroups(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 2);
	assert.match(diagnostics[0].message, /ровно одна пустая строка/);
	assert.match(diagnostics[0].message, /внешние библиотеки → алиас "~"/);
});

test("import-groups: запрещает больше одной пустой строки между группами", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { useEffect } from "react";


import { helper } from "~/shared/helper";`,
	);

	const diagnostics = checkImportGroups(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 4);
	assert.match(diagnostics[0].message, /ровно одна пустая строка/);
});

test("import-groups: запрещает пустые строки внутри одной группы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { useEffect } from "react";

import { useState } from "react";`,
	);

	const diagnostics = checkImportGroups(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 3);
	assert.match(diagnostics[0].message, /одной группы/);
});

test("import-groups: требует порядок групп", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { local } from "./local";

import { helper } from "~/shared/helper";`,
	);

	const diagnostics = checkImportGroups(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].line, 3);
	assert.match(diagnostics[0].message, /порядке/);
});

test("import-groups: корректно считает строки многострочного импорта", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import {
	useEffect,
} from "react";

import { helper } from "~/shared/helper";`,
	);

	assert.deepEqual(checkImportGroups(root), []);
});

test("import-groups: проверяет конкретный файл и игнорирует CSS", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/modules/demo/index.tsx",
		`import { useEffect } from "react";
import { helper } from "~/shared/helper";`,
	);
	writeFixture(
		root,
		"src/modules/demo/broken.ts",
		`import { useEffect } from "react";
import { helper } from "~/shared/helper";`,
	);
	writeFixture(root, "src/modules/demo/index.css", "@import './theme.css';");

	assert.equal(checkImportGroups(root, "src/modules/demo/index.tsx").length, 1);
	assert.equal(checkImportGroups(root).length, 2);
});
