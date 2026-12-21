import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { fixture, inspect, valid } from "./fixtures.js";

const cli = fileURLToPath(new URL("../check.js", import.meta.url));
function run(root, ...args) {
	const result = spawnSync(process.execPath, [cli, "--json", ...args], {
		cwd: root,
		encoding: "utf8",
	});
	return { status: result.status, ...JSON.parse(result.stdout) };
}

test("CLI различает успех, нарушение и неполный анализ", (t) => {
	const ok = fixture(t, { "src/pages/a/index.tsx": "export default 1" });
	const report = run(ok);
	assert.equal(report.status, 0);
	assert.equal(report.coverage.pages, 1);
	assert.equal(report.coverage.libs, 0);
	assert.equal(report.coverage.modules, undefined);
	assert.equal(run(ok, "--addons=unknown").status, 2);
	assert.equal(run(ok, "--path=missing").status, 2);
	assert.equal(run(fixture(t, {})).status, 2);
	const fail = run(fixture(t, { "src/pages/a/index.tsx": "\nimport '../b'" }));
	assert.equal(fail.status, 1);
	assert.equal(fail.errors[0].line, 2);
	assert.equal(fail.errors[0].doc, "scripts/pages/README.md");
	const broken = run(fixture(t, { "src/main.ts": "const =" }));
	assert.equal(broken.status, 2);
	assert.equal(broken.errors[0].rule, "parse");
});
test("Другой исходный каталог, псевдоним, список пакетов и имена входов", (t) => {
	const config = {
		source: "client",
		alias: "@",
		pageFolders: ["screens"],
		view: "index.js",
		entry: "index.js",
		globalImports: ["kit"],
	};
	const root = fixture(t, {
		"client/screens/account/index.js": "import 'kit/sub';\n\nimport '@/libs/api';",
		"client/libs/api/index.js": "",
		"simple-architecture.json": JSON.stringify(config),
	});
	assert.equal(run(root).status, 0);
	assert.equal(run(root, "--config=missing.json").status, 2);
});
test("Ограничение вывода сохраняет граф и пропускает тестовые файлы", async (t) => {
	const { errors, files } = await inspect(
		t,
		{
			"routes/a/index.tsx": "import '../b'",
			"routes/b/index.tsx": "import '../a'",
			"routes/a/__test__/x.ts": "const =",
			"routes/b/data.spec.ts": "const =",
		},
		{},
		"src/routes/a",
	);
	assert.equal(files, 2);
	assert.ok(errors.length);
	assert.ok(errors.every((e) => e.file === "src/routes/a/index.tsx"));
});
test("Отключённые расширения не проверяют дополнительные деревья", async (t) => {
	const result = await inspect(t, {
		"main.ts": "",
		"pages/profile/index.tsx": "import '~/modules/demo'",
		"modules/demo/index.ts": "const =",
		"flows/id/index.ts": "const =",
	});
	assert.deepEqual(result.errors, []);
	assert.deepEqual(result.skipped.sort(), ["flows", "modules"]);
	await valid(t, { "pages/a/index.tsx": "", "pages/a/mobile/index.tsx": "" });
});
test("Экспорт, import(), require и шаблонные строки обрабатываются как зависимости", async (t) => {
	const { errors } = await inspect(t, {
		"pages/a/index.tsx": "export * from '../b';\nimport('../b');\nrequire('../b');\nimport(`../b`)",
	});
	assert.deepEqual(
		errors.filter((e) => e.rule === "pages").map((e) => e.line),
		[1, 2, 3, 4],
	);
});
