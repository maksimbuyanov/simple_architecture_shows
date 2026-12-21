import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkFile } from "./check-file.js";
import { checkPlacement, collectImports } from "./consumers.js";
import { groupDiagnostics } from "./report.js";

test("Разбор файла с ошибкой помечает цепочку предков и пропускает ненадёжный вывод о размещении", (t) => {
	const root = createProject(t);
	const file = writeFixture(root, "src/routes/a/b/index.tsx", "const =");
	const parent = {};
	const node = { parent };
	const ctx = {
		root,
		errors: [],
		nodes: new Map([["button", { parent }]]),
		importers: new Map([["button", new Set()]]),
	};
	checkFile(ctx, node, file);
	assert.equal(ctx.errors[0].rule, "parse");
	assert.ok(node.incomplete && parent.incomplete);
	assert.deepEqual(checkPlacement(ctx), []);
});

test("Карта хранит одного потребителя для двух путей к одному публичному входу", (t) => {
	const root = createProject(t);
	const file = writeFixture(root, "src/routes/a/list/index.tsx");
	const dir = `${root}/src/routes/a/components/button`;
	const parent = { dir: `${root}/src/routes/a` };
	const node = { dir: `${parent.dir}/list`, parent };
	const ctx = {
		root,
		nodes: new Map([[dir, { parent }]]),
		importers: new Map([[dir, new Set()]]),
	};
	const refs = [
		"../components/button",
		"~/routes/a/components/button/index.tsx",
		"react",
	].map((specifier) => ({ specifier, node: { loc: { start: { line: 1 } } } }));
	const result = collectImports(ctx, node, file, refs);
	assert.equal(result.localImports.length, 2);
	assert.deepEqual(ctx.importers.get(dir), new Set([file]));
});

test("Отчёт группирует однотипные причины, сохраняет разные строки и ID, исключает дубли", () => {
	const a = { rule: "a", file: "a.ts", line: 1, message: 'Импорт "foo"' };
	const result = groupDiagnostics([
		a,
		a,
		{ ...a, line: 2, message: 'Импорт "bar"' },
		{ ...a, rule: "b" },
	]);
	assert.equal(result.size, 2);
	assert.deepEqual(
		[...result.get("[a] Импорт …")],
		['a.ts:1 Импорт "foo"', 'a.ts:2 Импорт "bar"'],
	);
});
