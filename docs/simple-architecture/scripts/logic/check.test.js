import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Файл presenter.ts может экспортировать хук", async (t) => {
	const config = {};
	await valid(
		t,
		{
			"pages/a/index.tsx": "import './logic/presenter'",
			"pages/a/logic/presenter.ts": "export function usePresenter(){}",
		},
		config,
	);
	await invalid(
		t,
		"logic",
		{ "pages/a/index.tsx": "", "pages/a/logic/usePresenter.ts": "" },
		config,
	);
});
