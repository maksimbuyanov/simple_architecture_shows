import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkUtils, DEFAULT_CONFIG } from "./utils.js";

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

test("utils: разрешает utils на уровне компонента (страницы)", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/search/index.tsx");
	writeFixture(
		root,
		"src/pages/search/utils/normalizeQuery.ts",
		`export const normalizeQuery = (query: string) => query.trim();`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: общие utils компонента могут зависеть от tasks, storages и react", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/search/index.tsx");
	writeFixture(
		root,
		"src/pages/search/utils/useSearchCard.ts",
		`import { useState } from "react";
import { toggleFavorite } from "../tasks/toggle-favorite";
import { searchStorage } from "../storages/search";

export const useSearchCard = () => {
	const [query] = useState(searchStorage.query);
	return { query, onToggle: toggleFavorite };
};`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: приватные logic/utils по-прежнему не импортируют tasks и storages", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/search/index.tsx");
	writeFixture(
		root,
		"src/pages/search/logic/utils/readQuery.ts",
		`import { searchShows } from "../tasks/search-shows";
import { searchStorage } from "../storages/shows";

export const readQuery = () => searchShows(searchStorage.query);`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 2);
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
	writeFixture(root, "src/utils/retry/retry.ts", `export class RetryPolicy {}`);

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
			utilsDirName: "helpers",
			logicDirName: "controller",
			dumpFileNames: ["helpers"],
		}),
		[],
	);
});

test("utils: проверяет имя файла с функцией в общем src/utils", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/utils/html/strip-html.ts",
		`export const stripHtml = (html: string) => html;`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /stripHtml/);
});

test("utils: запрещает импортировать tasks и storages значениями", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/readQuery.ts",
		`import { searchShows } from "../tasks/search-shows";
import { searchStorage } from "../storages/shows";
export const readQuery = () => [searchShows, searchStorage];`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 2);
	assert.match(diagnostics[0].message, /task/);
	assert.match(diagnostics[1].message, /store/);
});

test("utils: разрешает type-only импорты из tasks и storages", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/readQuery.ts",
		`import type { SearchResult } from "../tasks/search-shows";
import type { SearchState } from "../storages/shows";
export const readQuery = (value: SearchResult, state: SearchState) => [value, state];`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: разрешает другие утилиты, константы и libs", (t) => {
	const root = createProject(t);
	writeFixture(root, "src/pages/search/logic/utils/helper.ts");
	writeFixture(root, "src/pages/search/logic/types.ts");
	writeFixture(root, "src/libs/notifications/index.ts");
	writeFixture(
		root,
		"src/pages/search/logic/utils/readQuery.ts",
		`import { helper } from "./helper";
import { FLAG_GROUPS } from "../types";
import { showError } from "~/libs/notifications";
export const readQuery = () => [helper, FLAG_GROUPS, showError];`,
	);

	assert.deepEqual(checkUtils(root), []);
});

test("utils: запрещает импортировать сторонний пакет значением", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		"src/pages/search/logic/utils/readQuery.ts",
		`import debounce from "debounce";
export const readQuery = () => debounce;`,
	);

	const diagnostics = checkUtils(root);

	assert.equal(diagnostics.length, 1);
	assert.match(diagnostics[0].message, /только другие утилиты/);
});
