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

export async function inspect(t, files, config = {}, target) {
	const root = fixture(
		t,
		Object.fromEntries(Object.entries(files).map(([name, value]) => [`src/${name}`, value])),
	);
	const result = await analyze(root, config, target);
	assert.equal(result.incomplete, false, JSON.stringify(result.errors));
	return result;
}

export async function valid(t, files, config) {
	const { errors } = await inspect(t, files, config);
	assert.deepEqual(errors, []);
}

export async function invalid(t, rule, files, config, pattern) {
	const { errors } = await inspect(t, files, config);
	assert.ok(
		errors.some((e) => e.rule === rule && (!pattern || pattern.test(e.message))),
		JSON.stringify(errors),
	);
}
