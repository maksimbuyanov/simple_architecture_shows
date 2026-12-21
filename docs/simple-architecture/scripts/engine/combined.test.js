import test from "node:test";
import { invalid, valid } from "./fixtures.js";

const options = { addons: ["flows", "byDevice", "modules"] };
const base = "modules/auth/flows/sign-up";
const project = {
	"components/card/index.tsx": "",
	"main.tsx": 'import "./app"',
	"app/index.tsx": 'import "~/modules/auth/flows/sign-up"',
	"modules/auth/features/otp/index.tsx": 'import "~/modules/auth/components/code"',
	"modules/auth/components/code/index.tsx": "",
	[`${base}/index.ts`]: 'export * from "./routes/enter"',
	[`${base}/routes/enter/index.tsx`]: 'import "~/modules/auth/features/otp"',
	[`${base}/routes/enter/mobile/index.tsx`]: "",
	[`${base}/routes/enter/desktop/index.tsx`]: "",
	[`${base}/routes/finish/index.tsx`]: "",
};
test("Композиция трёх расширений и вложенные границы", async (t) => {
	await valid(t, project, options);
	for (const [rule, file, code] of [
		["byDevice", `${base}/routes/enter/desktop/index.tsx`, "import '../mobile'"],
		["pages", `${base}/routes/enter/index.tsx`, "import '../finish'"],
		["flows", "app/index.tsx", "import '~/modules/auth/flows/sign-up/tasks/send'"],
		["modules", "features/a/index.tsx", "import '~/modules/auth/tasks/load'"],
		["features", "app/index.tsx", "import '~/modules/auth/features/otp/utils/parse'"],
		["byDevice", "app/router/desktop/index.ts", ""],
		["byDevice", "components/card/mobile/index.tsx", ""],
	])
		await invalid(t, rule, { ...project, [file]: code }, options);
});
test("Вход в приватную логику, приватные помощники и общие ресурсы", async (t) => {
	const files = {
		"pages/a/index.tsx": "import './logic/presenter'",
		"pages/a/logic/presenter.ts": "import './tasks/send'",
		"pages/a/logic/tasks/send/index.ts": "import './prepare'",
		"pages/a/logic/tasks/send/prepare.ts": "",
		"pages/a/card/index.tsx": "import '~/pages/a/components/title'",
		"pages/a/components/title/index.tsx": "",
	};
	await valid(t, files);
	for (const [rule, file, source] of [
		["logic", "pages/a/card/index.tsx", "import '../logic/presenter'"],
		["tasks", "pages/a/logic/presenter.ts", "import './tasks/send/prepare'"],
		["components", "pages/a/card/index.tsx", ""],
		["components", "pages/a/index.tsx", "import './logic/tasks/send'"],
		["components", "pages/a/index.tsx", "export const Page=()=>{load();return null}"],
		["logic", "pages/a/logic/presenter.ts", "export function presenter(){return {save:()=>0}}"],
	])
		await invalid(t, rule, { ...files, [file]: source });
});
test("Совпадающие имена входов не превращают задачу в компонент", async (t) => {
	const config = { view: "index.ts", entry: "index.ts" };
	const files = {
		"pages/home/index.ts": "import './logic/presenter'",
		"pages/home/logic/presenter.ts": "import './tasks/send'",
		"pages/home/logic/tasks/send/index.ts": "import './prepare'",
		"pages/home/logic/tasks/send/prepare.ts": "",
	};
	await valid(t, files, config);
	await invalid(
		t,
		"tasks",
		{ ...files, "pages/home/logic/tasks/send/index.ts": "throw 1" },
		config,
	);
});
test("Библиотеки, пути, формат и предел длины", async (t) => {
	for (const [rule, file, source] of [
		["libs", "ui-kit/button.ts", ""],
		["libs", "libs/map/core/point.ts", "import '../adapters/hook'"],
		["libs", "utils/use.ts", "import '~/libs/map/core/data'"],
		["imports", "main.ts", "import './app/index.ts'"],
		["imports", "app/init.ts", "import '~/libs/map';\nimport './data'"],
		["naming", "utils/wrongName/index.ts", ""],
		["naming", "utils/example.ts", "void 1;\nvoid 2;"],
		["tasks", "tasks/load.ts", "import 'ui/core'"],
	])
		await invalid(
			t,
			rule,
			{ "libs/map/index.ts": "", [file]: source },
			{ maxLines: 1, globalImports: ["ui"], uiImports: ["ui"] },
		);
});
