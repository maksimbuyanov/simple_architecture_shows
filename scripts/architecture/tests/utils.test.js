import assert from "node:assert/strict";
import test from "node:test";

import { checkUtils, DEFAULT_CONFIG } from "../rules/utils.js";
import { createProject, writeFixture } from "./fixtures.js";

test("utils: разрешает функцию в logic/utils с тем же именем", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/normalizeQuery.ts",
		`export const normalizeQuery = (query: string) => query.trim().toLowerCase();`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: запрещает файл utils.ts", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils.ts",
		`export const normalizeQuery = (query: string) => query.trim();`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /файле utils/);
});

test("utils: требует logic/utils для утилит страницы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/utils/normalizeQuery.ts",
		`export const normalizeQuery = (query: string) => query.trim();`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /logic/);
});

test("utils: разрешает utils внутри logic вложенного компонента", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/search-bar/logic/utils/formatRating.ts",
		`export const formatRating = (rating: number) => String(rating);`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: требует имя файла по единственной функции", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/helpers.ts",
		`export const normalizeQuery = (query: string) => query.trim();`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /normalizeQuery/);
});

test("utils: разрешает группировку функций одного домена", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/currentTab.ts",
		`export const getCurrentTab = () => "all";
export const setCurrentTab = (tab: string) => tab;`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: запрещает называть файл с группой функций как одну из них", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/getCurrentTab.ts",
		`export const getCurrentTab = () => "all";
export const setCurrentTab = (tab: string) => tab;`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /несколько/);
});

test("utils: не проверяет тесты и index-файлы", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/__test__/normalizeQuery.test.ts",
		`import { normalizeQuery } from "../normalizeQuery";
it("works", () => expect(normalizeQuery(" a ")).toBe("a"));`,
	);
	writeFixture(
		root,
		"src/pages/search/logic/utils/index.ts",
		`export { normalizeQuery } from "./normalizeQuery";`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: разрешает общий примитив в src/utils", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/utils/request-guard/request-guard.ts",
		`export class RequestGuard {}`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: принимает настраиваемые имена папок", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/features/search/controller/helpers/normalizeQuery.ts",
		`export const normalizeQuery = (query: string) => query.trim();`,
	);

	assert.deepEqual(
		checkUtils(root, "src", {
			...DEFAULT_CONFIG,
			pagesRoot: "src/features",
			utilsDirName: "helpers",
			logicDirName: "controller",
			dumpFileNames: ["helpers"],
		}),
		[],
	);
});
