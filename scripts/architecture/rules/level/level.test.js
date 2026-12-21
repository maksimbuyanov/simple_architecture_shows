import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkLevels } from "./level.js";

function project(t, files) {
	const root = createProject(t);
	for (const [name, code] of Object.entries(files))
		writeFixture(root, `src/routes/page/${name}`, code);
	return root;
}

test("Уровень проверяет View, приватность logic, обработчики и зависимости task", (t) => {
	const root = project(t, {
		"index.tsx": 'import "./logic/usePresenter";\nimport "./tasks/load";',
		"logic/usePresenter.ts":
			"export function usePresenter(){return {save:()=>true}}",
		"tasks/load.ts":
			'import "~/routes/page/logic/usePresenter";\nimport "react";',
	});
	assert.deepEqual(
		checkLevels(root)
			.map((e) => e.rule)
			.sort(),
		["logic-isolation", "presenter-handlers", "tasks", "tasks", "view-tasks"],
	);
});

test("Подветка сохраняет контекст и ошибки других уровней не прерывают обход", (t) => {
	const root = project(t, {
		"index.tsx": 'import "./child/list";',
		"child/index.tsx": 'import "~/routes/page/logic/private";',
		"child/list/index.tsx":
			'import "~/routes/page/components/button/index.tsx";\nimport "~/routes/page/utils/format";\nimport "~/routes/page/logic/private";',
		"components/button/index.tsx": 'import "~/routes/page/child";',
	});
	const all = checkLevels(root);
	assert.deepEqual(all.map((e) => e.rule).sort(), [
		"child-internals",
		"child-internals",
		"logic-isolation",
		"logic-isolation",
	]);
	const child = "src/routes/page/child";
	const scoped = all.filter((e) => e.file.startsWith(`${child}/`));
	assert.deepEqual(checkLevels(root, child), scoped);
	assert.deepEqual(checkLevels(root, `${child}/index.tsx`), scoped);
});

test("Учитываются только внешние потребители публичного входа в дереве владельца", (t) => {
	const root = project(t, {
		"index.tsx": 'import "./components/sheet";',
		"components/sheet/index.tsx": "",
		"components/input/index.tsx": 'import "./index";',
		"components/button/index.tsx": "",
		"child/index.tsx": 'import "~/routes/page/components/button";',
	});
	const errors = checkLevels(root);
	assert.equal(errors.length, 2);
	assert.match(
		errors.find((e) => e.file.includes("/sheet/")).message,
		/только/,
	);
	assert.match(
		errors.find((e) => e.file.includes("/input/")).message,
		/нет потребителей/,
	);
	writeFixture(
		root,
		"src/routes/page/child/index.tsx",
		'import "~/routes/page/components/button"; import "~/routes/page/components/sheet";',
	);
	assert.equal(checkLevels(root).length, 1);
});

test("Ошибка разбора не скрывает нарушения в соседней ветке", (t) => {
	const root = project(t, {
		"index.tsx": "",
		"components/button/index.tsx": "",
		"broken/index.tsx": "export const =",
		"other/index.tsx": 'import "~/routes/another";',
	});
	assert.deepEqual(
		checkLevels(root).map((e) => e.rule),
		["parse", "page-isolation"],
	);
});

test("CLI группирует ошибки, сохраняет строки и не исправляет исходники", (t) => {
	const code = 'import "./tasks/find";\nimport "./tasks/save";';
	const root = project(t, { "index.tsx": code, "child/index.tsx": "" });
	const run = (...args) =>
		spawnSync(
			process.execPath,
			[fileURLToPath(new URL("./level.js", import.meta.url)), ...args],
			{ cwd: root, encoding: "utf8" },
		);
	const result = run();
	assert.equal(result.status, 1);
	assert.match(result.stderr, /view-tasks.*\(2\)/);
	assert.match(result.stderr, /index.tsx:1/);
	assert.match(result.stderr, /index.tsx:2/);
	assert.equal(readFileSync(`${root}/src/routes/page/index.tsx`, "utf8"), code);
	assert.equal(run("--path", "src/routes/page/child").status, 0);
	assert.equal(run("src/routes/missing").status, 1);
});
