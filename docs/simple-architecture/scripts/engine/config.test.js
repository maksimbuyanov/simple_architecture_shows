import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import defaults from "../defaults.json" with { type: "json" };
import example from "../example.json" with { type: "json" };
import { configure } from "./config.js";

test("Настройки, пример и справочник совпадают", () => {
	const doc = readFileSync(new URL("../configuration.md", import.meta.url), "utf8");
	for (const key of Object.keys(defaults)) {
		assert.ok(doc.includes(`\`${key}\``), key);
		assert.ok(Object.hasOwn(example, key), key);
	}
	const config = configure(example);
	assert.deepEqual(config.globalImports, [...example.globalImports, ...example.uiImports]);
	assert.deepEqual(configure({ pageFolders: ["screens"] }).pageFolders, ["screens"]);
	assert.equal(configure({ entry: "index.js" }).presenter, "presenter.js");
	for (const [, json] of doc.matchAll(/```json\n([\s\S]*?)```/g)) configure(JSON.parse(json));
});

test("Нельзя подменить слои, выходить из проекта и открыть произвольную папку", () => {
	for (const config of [
		null,
		{ unknown: true },
		{ pageFolders: [] },
		{ pageFolders: ["pages"] },
		{ pageFolders: ["libs"] },
		{ view: "../index.tsx" },
		{ entry: "index.css" },
		{ source: "../other" },
		{ uiImports: "react" },
		{ alias: "@/" },
		{ filePattern: "[" },
		{ libraryExports: ["utils/x"] },
		{ librarySources: { "libs/x": ["local"] } },
	])
		assert.throws(() => configure(config));
});
