import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

import { createProject, writeFixture } from "../architecture/tests/fixtures.js";

test("Архив работает вне репозитория без зависимостей целевого приложения", (t) => {
	const out = createProject(t);
	const repo = createProject(t);
	const unpacked = createProject(t);
	const built = execFileSync(
		process.execPath,
		["scripts/plugin/package.js", out],
		{ encoding: "utf8" },
	).trim();
	execFileSync("tar", [
		"-xzf",
		path.join(out, "simple-arch.tar.gz"),
		"-C",
		unpacked,
	]);
	const root = path.join(unpacked, path.basename(built));
	const catalog = JSON.parse(
		readFileSync(path.join(root, ".agents/plugins/marketplace.json"), "utf8"),
	);
	const plugin = path.join(root, catalog.plugins[0].source.path);
	assert.equal(
		JSON.parse(readFileSync(path.join(plugin, "plugin.json"), "utf8")).name,
		catalog.plugins[0].name,
	);
	const tool = path.join(plugin, "skills/simple-arch/audit.js");
	const run = (mode, ...args) =>
		spawnSync(process.execPath, [tool, mode, repo, ...args], {
			cwd: unpacked,
			encoding: "utf8",
		});
	writeFixture(repo, "src/routes/empty/types.ts", "");
	assert.equal(run("level").status, 2);
	const file = writeFixture(
		repo,
		"src/routes/demo/index.tsx",
		'import "./tasks/load";',
	);
	const result = run("level", "--json");
	assert.equal(result.status, 1, result.stderr);
	assert.equal(JSON.parse(result.stdout).errors[0].rule, "view-tasks");
	assert.equal(readFileSync(file, "utf8"), 'import "./tasks/load";');
	assert.match(run("rules", "src/routes/demo/index.tsx").stdout, /view-tasks/);
	writeFixture(repo, "src/demo.ts", 'import "react";\nimport "./local";');
	const all = run("all");
	assert.equal(all.status, 1);
	assert.match(all.stderr, /\[import-groups\]/);
	const filtered = run("all", "--skip-rule=import-groups");
	assert.equal(filtered.status, 1);
	assert.deepEqual(
		filtered.stderr.match(/^\[.*$/gm),
		all.stderr.match(/^\[(?!import-groups\]).*$/gm),
	);
	const unknown = run("all", "--skip-rule=unknown");
	assert.equal(unknown.status, 2);
	assert.match(unknown.stderr, /Неизвестное архитектурное правило/);
	writeFixture(repo, "src/routes/demo/index.tsx", "export const x = 1;");
	assert.equal(run("level").status, 0);
	writeFixture(repo, "src/routes/demo/index.tsx", "export const =");
	assert.equal(run("level").status, 2);
});
