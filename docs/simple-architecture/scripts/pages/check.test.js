import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Изоляция экранов", async (t) => {
	const config = {};
	await valid(
		t,
		{ "pages/home/index.tsx": "import './card'", "pages/home/card/index.tsx": "" },
		config,
	);
	await invalid(
		t,
		"pages",
		{ "routes/home/index.tsx": "import '~/routes/about'", "routes/about/index.tsx": "" },
		config,
	);
});
