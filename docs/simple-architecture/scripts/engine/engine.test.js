import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { fixture, inspect, shell } from "./fixtures.js";

const base = Object.fromEntries(Object.entries(shell).map(([k, v]) => [`src/${k}`, v]));
const cli = fileURLToPath(new URL("../check.js", import.meta.url));
function run(root, ...args) {
	const result = spawnSync(process.execPath, [cli, "--json", ...args], {
		cwd: root,
		encoding: "utf8",
	});
	return { status: result.status, ...JSON.parse(result.stdout) };
}

test("CLI различает успех, нарушение и неполный анализ", (t) => {
	const ok = fixture(t, { ...base, "src/routes/a/index.tsx": "export function A(){return null}" });
	const report = run(ok);
	assert.equal(report.status, 0);
	assert.equal(report.coverage.routes, 1);
	assert.equal(report.coverage.libs, 0);
	assert.equal(report.coverage.modules, undefined);
	assert.equal(run(ok, "--addons=unknown").status, 2);
	assert.equal(run(ok, "missing").status, 2);
	assert.equal(run(ok, "src/routes/a").status, 0);
	assert.equal(run(ok, "src/routes/a/index.tsx").status, 0);
	assert.equal(run(ok, "src", "other").status, 2);
	assert.equal(run(fixture(t, {})).status, 2);
	const fail = run(
		fixture(t, { "src/routes/a/index.tsx": "\nimport '../b'\nexport function A(){return null}" }),
	);
	assert.equal(fail.status, 1);
	assert.equal(fail.errors[0].line, 2);
	assert.equal(fail.errors[0].doc, "scripts/routes/README.md");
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
		"client/main.js": "import './app'",
		"client/app/index.js": "import './router'\nimport './style.css'",
		"client/app/router.js": "",
		"client/app/style.css": "",
		"client/screens/account/index.js": "import 'kit/sub';\nexport function Account(){return null}",
		"client/logic/load.js": "import '@/libs/api'",
		"client/libs/api/index.js": "",
		"simple-architecture.json": JSON.stringify(config),
	});
	assert.equal(run(root).status, 0);
});
test("Ограничение вывода сохраняет граф и пропускает тестовые файлы", (t) => {
	const { errors, files } = inspect(
		t,
		{
			"routes/a/index.tsx": "import '../b'\nexport function A(){return null}",
			"routes/b/index.tsx": "import '../a'\nexport function B(){return null}",
			"routes/a/__test__/x.ts": "const =",
			"routes/b/data.spec.ts": "const =",
		},
		{},
		"src/routes/a",
	);
	assert.equal(files, 1);
	assert.ok(errors.length);
	assert.ok(errors.every((e) => e.file === "src/routes/a/index.tsx"));
});
test("Имена обычных компонентов не включают проверку модулей и сценариев", (t) => {
	const { coverage, errors } = inspect(t, {
		...shell,
		"routes/profile/index.tsx": "export function Profile(){return null}",
		"routes/profile/modules/index.tsx": "export function Modules(){return null}",
		"features/flows/index.ts": "export {format} from './utils/format'",
		"features/flows/utils/format.ts": "export function format(){}",
		"utils/mobile/index.ts": "",
	});
	assert.deepEqual(errors, []);
	for (const name of ["modules", "flows", "byDevice"]) assert.equal(coverage[name], undefined);
});

test("Команда без параметров проверяет все слои внутри модуля и сценария", (t) => {
	const root = fixture(t, {
		...base,
		"src/modules/auth/flows/login/index.ts": "import './routes/phone'\nimport './routes/confirm'",
		"src/modules/auth/flows/login/routes/phone/logic/presenter.ts": "export function presenter(){}",
		"src/modules/auth/flows/login/routes/phone/index.tsx": "export function Phone(){return null}",
		"src/modules/auth/flows/login/routes/phone/logic/tasks/load.ts":
			"export function load(){throw 1}",
		"src/modules/auth/flows/login/routes/confirm/index.tsx":
			"import './mobile'\nexport function Confirm(){return null}",
		"src/modules/auth/flows/login/routes/confirm/mobile/index.tsx":
			"export function Mobile(){return null}",
		"src/modules/auth/features/otp/index.ts": "export {format} from './utils/format'",
		"src/modules/auth/features/otp/utils/format.ts": "export function format(){}",
	});
	const report = run(root);
	assert.equal(report.status, 1);
	assert.equal(report.coverage.modules, 8);
	assert.equal(report.coverage.flows, 6);
	assert.equal(report.coverage.byDevice, 2);
	assert.equal(report.coverage.features, 2);
	assert.deepEqual(
		report.errors.map((e) => e.rule),
		["tasks", "byDevice"],
	);
	const plain = spawnSync(process.execPath, [cli], { cwd: root, encoding: "utf8" });
	assert.equal(plain.status, 1);
	assert.match(plain.stdout, /modules/);
	assert.match(plain.stderr, /confirm\/desktop\/index.tsx/);
	assert.match(plain.stderr, /addons\/byDevice\/scripts\/README.md/);
});

test("Синтаксические ошибки внутри модулей и сценариев видны сразу", (t) => {
	const report = run(
		fixture(t, { "src/modules/chat/index.ts": "const =", "src/flows/book/index.ts": "const =" }),
	);
	assert.equal(report.status, 2);
	assert.equal(report.errors.filter((e) => e.rule === "parse").length, 2);
});
test("Экспорт, import(), require и шаблонные строки обрабатываются как зависимости", (t) => {
	const { errors } = inspect(t, {
		"routes/a/index.tsx":
			"export * from '../b';\nimport('../b');\nrequire('../b');\nimport(`../b`);\nrequire.resolve('../b')",
	});
	assert.deepEqual(
		errors.filter((e) => e.rule === "routes").map((e) => e.line),
		[1, 2, 3, 4, 5],
	);
});

test("CLI указывает на корневую pages даже при проверке одного файла", (t) => {
	const root = fixture(t, {
		...base,
		"src/pages/catalog/index.tsx": "export function Catalog(){return null}",
		"src/routes/login/index.tsx": "export function Login(){return null}",
	});
	for (const target of ["src", "src/pages", "src/pages/catalog/index.tsx"]) {
		const report = run(root, target);
		assert.equal(report.status, 1);
		assert.deepEqual(
			report.errors.map((e) => e.file),
			["src/pages"],
		);
		assert.match(report.errors[0].message, /src\/routes/);
	}
	assert.equal(run(root, "src/routes").status, 0);
});
