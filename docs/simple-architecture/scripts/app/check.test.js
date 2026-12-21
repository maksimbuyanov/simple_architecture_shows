import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Композиция работает с публичным экраном", async (t) => {
	const config = {};
	await valid(t, { "app/router.ts": 'import "~/pages/a"', "pages/a/index.tsx": "" }, config);
	await invalid(
		t,
		"app",
		{
			"app/router.ts": 'import "~/pages/a/logic/tasks/load"',
			"pages/a/index.tsx": "",
			"pages/a/logic/tasks/load.ts": "",
		},
		config,
	);
});
