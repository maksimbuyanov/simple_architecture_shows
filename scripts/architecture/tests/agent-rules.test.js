import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { groupRules, readRules, selectRules } from "../agent-rules.js";
import { fileRules, finalRules } from "../rules/level/registry.js";

const rules = readRules(process.cwd());
test("Подсказки ограничены путём и совмещаются для вложенных ролей", () => {
	const names = (file) => selectRules(rules, file).map((r) => r.name);
	assert.deepEqual(names("src/routes/a/b/logic/tasks/load.ts"), [
		"logic.md",
		"routes.md",
		"tasks.md",
	]);
	assert.deepEqual(names("src/routes/a/tasks/load.ts"), [
		"routes.md",
		"tasks.md",
	]);
	assert.deepEqual(names("src/routes/a/logic-extra/new.ts"), ["routes.md"]);
	assert.deepEqual(names("src/routes/a/logic/usePresenter.ts"), [
		"logic.md",
		"presenter.md",
		"routes.md",
	]);
	assert.deepEqual(names("src/routes/a/components/card/index.tsx"), [
		"components.md",
		"routes.md",
		"view.md",
	]);
	assert.deepEqual(names("src/libs/ui/logic/usePresenter.ts"), []);
});
test("ID справочника совпадают с проверками и инструкциями", () => {
	const doc = readFileSync("docs/architecture/level-rules.md", "utf8");
	const entries = [...doc.matchAll(/^\| `([\w-]+)` \| (скрипт|агент) \|/gm)];
	const automated = entries
		.filter((row) => row[2] === "скрипт")
		.map((row) => row[1]);
	assert.deepEqual(
		automated.sort(),
		[...Object.keys(fileRules), ...Object.keys(finalRules)].sort(),
	);
	assert.deepEqual(
		new Set(entries.map((row) => row[1])),
		new Set(rules.flatMap((rule) => rule.ids)),
	);
});

test("Один вызов группирует общие инструкции и сохраняет область каждой маски", () => {
	const a = "src/routes/a/logic/tasks/load.ts";
	const b = "src/routes/a/logic/tasks/save.ts";
	const c = "src/routes/a/tasks/reset.ts";
	const groups = groupRules(rules, [a, b, c, a, "src/libs/x.ts"]);
	const grouped = Object.fromEntries(
		[...groups].map(([rule, files]) => [rule?.name ?? "none", files]),
	);
	assert.deepEqual(grouped, {
		"logic.md": [a, b],
		"routes.md": [a, b, c],
		"tasks.md": [a, b, c],
		none: ["src/libs/x.ts"],
	});
	assert.deepEqual([...groupRules(rules, [b]).values()], [[b], [b], [b]]);
});
