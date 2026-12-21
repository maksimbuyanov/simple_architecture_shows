import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { fixture } from "../engine/fixtures.js";

test("Распакованный плагин работает без репозитория и npm install", (t) => {
	const out = fixture(t, {}),
		dest = fixture(t, {}),
		repo = fixture(t, { "src/flows/book/index.ts": "export const book = 1;" });
	const script = fileURLToPath(new URL("./package.js", import.meta.url));
	const build = execFileSync(process.execPath, [script, out], {
		cwd: dest,
		encoding: "utf8",
	}).trim();
	execFileSync("tar", ["-xzf", path.join(out, "simple-arch.tar.gz"), "-C", dest]);
	const root = path.join(dest, path.basename(build));
	const marketplace = JSON.parse(
		readFileSync(path.join(root, ".agents/plugins/marketplace.json"), "utf8"),
	);
	const plugin = path.join(root, marketplace.plugins[0].source.path);
	const home = path.join(plugin, "skills/simple-arch");
	for (const file of [
		"SKILL.md",
		"README.md",
		"structure.ts",
		"src/app/README.md",
		"vendor/LICENSE-babel-parser",
	])
		assert.ok(existsSync(path.join(home, file)), file);
	assert.equal(existsSync(path.join(home, ".agents/rules")), false);
	const run = spawnSync(
		process.execPath,
		[path.join(home, "scripts/check.js"), `--root=${repo}`, "--addons=flows", "--json"],
		{ cwd: dest, encoding: "utf8" },
	);
	assert.equal(run.status, 1, run.stderr);
	const report = JSON.parse(run.stdout);
	assert.equal(report.errors[0].rule, "flows");
	assert.ok(existsSync(path.join(home, report.errors[0].doc)));
	assert.equal(
		readFileSync(path.join(repo, "src/flows/book/index.ts"), "utf8"),
		"export const book = 1;",
	);
});
