import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Общие ресурсы не зависят от веток даже через типы", (t) => {
	for (const layer of ["tasks", "storages", "utils", "logic"])
		invalid(t, "access", {
			[`${layer}/sample.ts`]: "import type {X} from '~/features/x'",
			"features/x/index.ts": "export type {X} from './utils/x'",
			"features/x/utils/x.ts": "export type X=string",
		});
});
test("View видит свой presenter, типы, UI и стили", (t) => {
	const files = {
		"routes/a/types.ts": "export type X=string",
		"routes/a/index.module.css": "",
		"routes/a/index.tsx":
			"import type {X} from './types'\nimport './index.module.css'\nexport function A(){return null}",
	};
	valid(t, files);
	for (const path of [
		"~/libs/api",
		"~/logic/use-data",
		"./storages/cart",
		"./utils/format",
		"./logic/utils/format",
		"./types",
	])
		invalid(t, "access", { ...files, "routes/a/index.tsx": `import '${path}'` });
});

test("Составные функции закрывают внутренности от внешних потребителей", (t) => {
	const files = {
		"utils/format/index.ts": "import './prepare'",
		"utils/format/prepare.ts": "",
		"tasks/run.ts": "import '~/utils/format'\nexport function run(){}",
	};
	valid(t, files);
	invalid(t, "access", {
		...files,
		"tasks/run.ts": "import '~/utils/format/prepare'\nexport function run(){}",
	});
});
