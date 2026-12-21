import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Границы прямого ребёнка", async (t) => {
	const config = {};
	await valid(t, { "pages/a/index.tsx": "import './card'", "pages/a/card/index.tsx": "" }, config);
	await invalid(
		t,
		"components",
		{
			"pages/a/index.tsx": "import './card/types'",
			"pages/a/card/index.tsx": "",
			"pages/a/card/types.ts": "",
		},
		config,
	);
});
