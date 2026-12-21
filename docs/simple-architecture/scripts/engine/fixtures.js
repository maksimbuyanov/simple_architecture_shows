import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { analyze } from "./analyze.js";

export function fixture(t, files) {
	const root = mkdtempSync(path.join(os.tmpdir(), "simple-arch-"));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	for (const [file, source] of Object.entries(files)) {
		const dest = path.join(root, file);
		mkdirSync(path.dirname(dest), { recursive: true });
		writeFileSync(dest, source);
	}
	return root;
}

export const shell = {
	"main.ts": "import './app'",
	"app/index.tsx": "import './router'\nimport './styles.css'",
	"app/router.ts": "",
	"app/styles.css": "",
	"libs/.keep": "",
};

export function inspect(t, files, config = {}, target) {
	const root = fixture(
		t,
		Object.fromEntries(Object.entries(files).map(([name, value]) => [`src/${name}`, value])),
	);
	const result = analyze(root, config, target);
	assert.equal(result.incomplete, false, JSON.stringify(result.errors));
	return result;
}

export function valid(t, files, config) {
	const base = { ...shell };
	if (files["main.tsx"] !== undefined) delete base["main.ts"];
	if (config?.view) {
		base[`app/${config.view}`] = base["app/index.tsx"];
		if (config.view !== "index.tsx") delete base["app/index.tsx"];
	}
	const { errors } = inspect(t, { ...base, ...files }, config);
	assert.deepEqual(errors, []);
}

export function invalid(t, rule, files, config, pattern) {
	const { errors } = inspect(t, files, config);
	assert.ok(
		errors.some((e) => e.rule === rule && (!pattern || pattern.test(e.message))),
		JSON.stringify(errors),
	);
}
