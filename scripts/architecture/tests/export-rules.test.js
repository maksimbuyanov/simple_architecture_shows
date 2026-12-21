import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import test from "node:test";

import { exportRules } from "../export-rules.js";
import { createProject, writeFixture } from "./fixtures.js";

test("Экспорт сохраняет обе маски, текст и защищает собственные инструкции коллег", (t) => {
	const root = createProject(t);
	writeFixture(
		root,
		".agents/rules/demo.md",
		'---\npaths: ["a/**","b/**"]\nids: ["demo"]\n---\nТекст',
	);
	for (const [client, expected, header] of [
		[
			"claude",
			".claude/rules/architecture-demo.md",
			'paths:\n  - "a/**"\n  - "b/**"',
		],
		[
			"cursor",
			".cursor/rules/architecture-demo.mdc",
			"globs: a/**,b/**\nalwaysApply: false",
		],
		[
			"copilot",
			".github/instructions/architecture-demo.instructions.md",
			'applyTo: "a/**,b/**"',
		],
	]) {
		const [file] = exportRules(root, client);
		assert.ok(file.endsWith(expected));
		const text = readFileSync(file, "utf8");
		assert.ok(text.includes(header) && text.endsWith("Текст\n"));
		exportRules(root, client);
		writeFileSync(file, "Мой текст");
		assert.throws(() => exportRules(root, client), /пользовательский/);
		assert.equal(readFileSync(file, "utf8"), "Мой текст");
	}
});
