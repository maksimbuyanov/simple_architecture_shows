import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { fixture, shell } from "./fixtures.js";

const cli = fileURLToPath(new URL("../check.js", import.meta.url));
const run = (cwd, ...args) =>
	spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });
const read = (cwd, name) => readFileSync(path.join(cwd, name), "utf8");

test("JSON-отчёт фильтруется, граф сохраняет весь проект и обратные связи", (t) => {
	const files = {
		...shell,
		"routes/a/index.tsx":
			"import type {X} from './types'\nimport './style.css'\nexport function A(){return null}",
		"routes/a/types.ts": "export type X=string",
		"routes/a/style.css": "",
		"routes/b/index.tsx":
			"import('~/routes/a')\nrequire('external')\nimport(name)\nexport function B(){return null}",
	};
	const root = fixture(
		t,
		Object.fromEntries(Object.entries(files).map(([k, v]) => [`src/${k}`, v])),
	);
	const result = run(
		root,
		"src/routes/a",
		"--json",
		"--output",
		"out/result.json",
		"--graph",
		"out/graph.json",
	);
	assert.equal(result.status, 0, result.stdout);
	assert.equal(read(root, "out/result.json"), result.stdout);
	assert.equal(JSON.parse(result.stdout).files, 3);
	const graph = JSON.parse(read(root, "out/graph.json"));
	const page = graph.files.find((f) => f.file === "src/routes/a/index.tsx");
	assert.equal(page.owner, "src/routes/a");
	assert.deepEqual(page.importedBy, ["src/routes/b/index.tsx"]);
	assert.equal(page.imports[0].typeOnly, true);
	assert.equal(page.imports[1].target, "src/routes/a/style.css");
	const other = graph.files.find((f) => f.file === "src/routes/b/index.tsx");
	assert.deepEqual(
		other.imports.map((r) => r.resolution),
		["local", "package", "dynamic"],
	);
	assert.equal(other.imports[0].target, page.file);
	assert.equal(other.imports[0].kind, "ImportExpression");
	assert.ok(graph.directories.includes("src/libs"));
});
test("Текстовый отчёт содержит замечания и итог, сохраняются коды 1 и 2", (t) => {
	const root = fixture(t, {
		"src/routes/a/index.tsx": "import '../b'\nexport function A(){return null}",
	});
	const result = run(root, "--output", "check.log");
	assert.equal(result.status, 1);
	const log = read(root, "check.log");
	assert.match(log, /Замечаний:/);
	assert.match(log, /routes\/README.md/);
	assert.match(result.stderr, /routes\/README.md/);
	const broken = fixture(t, { "src/main.ts": "const =" });
	const failure = run(broken, "--json", "--graph", "graph.json", "--output", "report.json");
	assert.equal(failure.status, 2);
	assert.equal(JSON.parse(read(broken, "report.json")).incomplete, true);
	assert.equal(JSON.parse(read(broken, "graph.json")).files[0].parsed, false);
	for (const args of [
		["--graph"],
		["--graph", "a", "--output", "./a"],
		["--output", "src/main.ts"],
		["--graph", "src"],
	])
		assert.equal(run(broken, ...args).status, 2);
	assert.equal(read(broken, "src/main.ts"), "const =");
	assert.match(run(broken, "--help").stdout, /--graph/);
});
