import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkFileLength, countLines, MAX_FILE_LINES } from "./file-length.js";

test("file-length: принимает файл ровно на 120 строк", (t) => {
	const root = createProject(t);
	const content = `${Array(MAX_FILE_LINES).fill("const value = 1;").join("\n")}\n`;
	writeFixture(root, "src/routes/valid.ts", content);

	assert.deepEqual(checkFileLength(root), []);
});

test("file-length: отклоняет файл на 121 строку", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/invalid.ts",
		Array(MAX_FILE_LINES + 1)
			.fill("const value = 1;")
			.join("\n"),
	);

	const diagnostics = checkFileLength(root);
	assert.equal(diagnostics.length, 1);
	assert.equal(diagnostics[0].file, "src/routes/invalid.ts");
	assert.equal(diagnostics[0].line, 121);
	assert.match(diagnostics[0].message, /121 строк/);
});

test("file-length: не проверяет тесты в __test__", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/routes/__test__/long.test.ts",
		Array(MAX_FILE_LINES + 1)
			.fill("const value = 1;")
			.join("\n"),
	);

	assert.deepEqual(checkFileLength(root), []);
});

test("file-length: корректно считает CRLF и пустой файл", () => {
	assert.equal(countLines("first\r\nsecond\r\n"), 2);
	assert.equal(countLines(""), 0);
});
