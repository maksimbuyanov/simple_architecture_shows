import test from "node:test";
import { invalid, valid } from "../../../scripts/engine/fixtures.js";

test("У страницы две композиции", async (t) => {
	const config = { addons: ["byDevice"] };
	await valid(
		t,
		{ "pages/a/index.tsx": "", "pages/a/desktop/index.tsx": "", "pages/a/mobile/index.tsx": "" },
		config,
	);
	await invalid(t, "byDevice", { "pages/a/index.tsx": "", "pages/a/mobile/index.tsx": "" }, config);
});
