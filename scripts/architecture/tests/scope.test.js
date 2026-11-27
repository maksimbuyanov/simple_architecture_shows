import assert from "node:assert/strict";
import test from "node:test";

import { DEFAULT_START_PATH, parseCheckArguments } from "../lib/common.js";
import { checkFolderNames } from "../rules/folder-names.js";
import { createProject, writeFixture } from "./fixtures.js";

test("scope: по умолчанию используется src/modules", () => {
	assert.equal(DEFAULT_START_PATH, "src/modules");
	assert.equal(parseCheckArguments([]).startPath, "src/modules");
});

test("scope: CLI принимает --path в двух формах", () => {
	assert.equal(parseCheckArguments(["--path", "src/app"]).startPath, "src/app");
	assert.equal(
		parseCheckArguments(["--path=src/shared"]).startPath,
		"src/shared",
	);
	assert.throws(() => parseCheckArguments(["--path"]), /нужно указать папку/);
});

test("scope: CLI принимает конкретные файлы и несколько целей", () => {
	const argumentsList = parseCheckArguments([
		"src/main.tsx",
		"--path",
		"src/modules",
		"--path=src/backend",
	]);

	assert.deepEqual(argumentsList.targets, [
		"src/main.tsx",
		"src/modules",
		"src/backend",
	]);
	assert.equal(argumentsList.startPath, "src/main.tsx");
	assert.deepEqual(parseCheckArguments([]).targets, []);
	assert.throws(
		() => parseCheckArguments(["--unknown"]),
		/Неизвестный аргумент/,
	);
});

test("scope: проверяются только файлы внутри выбранной папки", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/app/BadProvider/index.tsx");
	writeFixture(root, "src/modules/BadModule/index.tsx");

	assert.deepEqual(
		checkFolderNames(root).map((diagnostic) => diagnostic.file),
		["src/modules/BadModule"],
	);
	assert.deepEqual(
		checkFolderNames(root, "src/app").map((diagnostic) => diagnostic.file),
		["src/app/BadProvider"],
	);
});
