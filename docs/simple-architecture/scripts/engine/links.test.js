import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { layers } from "../layers.js";

const kit = fileURLToPath(new URL("../../", import.meta.url));
test("Ссылки из схем и Markdown остаются внутри переносимого каталога", () => {
	const missing = [];
	function inspect(file) {
		const text = readFileSync(path.join(kit, file), "utf8");
		for (const match of text.matchAll(/\[[^\]\n]+\]\(([^)#\n]+)(?:#[^)]*)?\)/g)) {
			const href = match[1];
			if (/^https?:/.test(href)) continue;
			const dir = file.endsWith("SKILL.md") ? kit : path.dirname(path.join(kit, file));
			const target = path.resolve(dir, href);
			if (!target.startsWith(kit) || !existsSync(target)) missing.push(`${file} → ${href}`);
		}
	}
	inspect("README.md");
	inspect("structure.ts");
	for (const folder of ["scripts", "src", "addons"])
		for (const file of readdirSync(path.join(kit, folder), { recursive: true }))
			if (/\.(md|ts)$/.test(file)) inspect(path.join(folder, file));
	assert.deepEqual(missing, []);
});
test("У каждой проверки есть документация и тесты", () => {
	for (const name of Object.keys(layers))
		for (const file of ["README.md", "check.test.js"])
			assert.ok(existsSync(path.join(kit, "scripts", name, file)), name);
});
