import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Публичный вход и независимое ядро", async (t) => {
	const config = { uiImports: ["ui"] };
	await valid(
		t,
		{ "libs/api/index.ts": "export * from './core/load'", "libs/api/core/load.ts": "import 'net'" },
		config,
	);
	await invalid(
		t,
		"libs",
		{ "libs/api/index.ts": "", "libs/api/core/load.ts": "import 'ui/router'" },
		config,
	);
});
