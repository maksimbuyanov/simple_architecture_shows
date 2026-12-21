import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Приватная реализация фичи", async (t) => {
	const config = {};
	await valid(
		t,
		{ "features/alerts/index.tsx": "", "app/index.tsx": "import '~/features/alerts'" },
		config,
	);
	await invalid(
		t,
		"features",
		{ "features/alerts/index.tsx": "", "app/index.tsx": "import '~/features/alerts/tasks/add'" },
		config,
	);
});
