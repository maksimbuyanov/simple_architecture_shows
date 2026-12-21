import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Композиция работает с публичным экраном", (t) => {
	valid(t, {
		"app/router.ts": 'import "~/routes/a"',
		"routes/a/index.tsx": "export function A(){return null}",
	});
	invalid(t, "app", {
		"app/router.ts": 'import "~/routes/a/logic/tasks/load"',
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/logic/tasks/load.ts": "export function load(){}",
	});
});

test("Только router подключает экраны, только main импортирует App", (t) => {
	for (const file of ["app/index.tsx", "app/providers/theme.tsx"])
		invalid(t, "app", {
			[file]: "import '~/routes/a'",
			"routes/a/index.tsx": "export function A(){return null}",
		});
	invalid(t, "app", { "main.ts": "import './app/providers/theme'", "app/providers/theme.tsx": "" });
	invalid(t, "app", { "utils/load.ts": "import '~/app'" });
});
