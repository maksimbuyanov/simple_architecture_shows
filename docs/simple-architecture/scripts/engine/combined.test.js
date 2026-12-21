import test from "node:test";
import { invalid, valid } from "./fixtures.js";

const base = "modules/auth/flows/sign-up";
const project = {
	"main.tsx": 'import "./app"',
	"app/router.ts": 'import "~/modules/auth/flows/sign-up"',
	"modules/auth/features/otp/index.ts": 'export { Code } from "./components/code"',
	"modules/auth/features/otp/components/code/index.tsx":
		'import "~/modules/auth/components/code"\nexport function Code(){return null}',
	"modules/auth/components/code/index.tsx": "export function Code(){return null}",
	[`${base}/index.ts`]: 'export * from "./routes/enter"\nexport * from "./routes/finish"',
	[`${base}/routes/enter/index.tsx`]:
		'import { Code } from "~/modules/auth/features/otp"\n\nimport "./mobile"\nimport "./desktop"\nexport function Page(){return null}',
	[`${base}/routes/enter/mobile/index.tsx`]: "export function Page(){return null}",
	[`${base}/routes/enter/desktop/index.tsx`]: "export function Page(){return null}",
	[`${base}/routes/finish/index.tsx`]: "export function Page(){return null}",
};
test("Композиция трёх расширений и вложенные границы", (t) => {
	valid(t, project);
	for (const [rule, file, code] of [
		["byDevice", `${base}/routes/enter/desktop/index.tsx`, "import '../mobile'"],
		["routes", `${base}/routes/enter/index.tsx`, "import '../finish'"],
		["flows", "app/index.tsx", "import '~/modules/auth/flows/sign-up/tasks/send'"],
		["modules", "features/a/index.tsx", "import '~/modules/auth/tasks/load'"],
		["features", "app/index.tsx", "import '~/modules/auth/features/otp/utils/parse'"],
		["byDevice", "app/router/desktop/index.ts", ""],
		["byDevice", "modules/auth/components/code/mobile/index.tsx", ""],
	])
		invalid(t, rule, { ...project, [file]: code });
});
test("Вход в приватную логику, приватные помощники и общие ресурсы", (t) => {
	const files = {
		"routes/a/index.tsx": "import './logic/presenter'\nexport function A(){return null}",
		"routes/a/logic/presenter.ts": "import './tasks/send'\nexport function presenter(){}",
		"routes/a/logic/tasks/send/index.ts": "import './prepare'\nexport function send(){}",
		"routes/a/logic/tasks/send/prepare.ts": "",
		"routes/a/card/index.tsx":
			"import { Title as Heading } from '~/routes/a/components/title'\nexport const Card=()=> <Heading/>",
		"routes/a/components/title/index.tsx": "export function Title(){return null}",
	};
	valid(t, files);
	for (const [rule, file, source] of [
		["logic", "routes/a/card/index.tsx", "import '../logic/presenter'"],
		["tasks", "routes/a/logic/presenter.ts", "import './tasks/send/prepare'"],
		["components", "routes/a/card/index.tsx", ""],
		["components", "routes/a/index.tsx", "import './logic/tasks/send'"],
		["components", "routes/a/index.tsx", "export const Page=()=>{load();return null}"],
		["logic", "routes/a/logic/presenter.ts", "export function presenter(){return {save:()=>0}}"],
	])
		invalid(t, rule, { ...files, [file]: source });
});
test("Совпадающие имена входов не превращают задачу в компонент", (t) => {
	const config = { view: "index.ts", entry: "index.ts" };
	const files = {
		"routes/home/index.ts": "import './logic/presenter'\nexport function Home(){return null}",
		"routes/home/logic/presenter.ts": "import './tasks/send'\nexport function presenter(){}",
		"routes/home/logic/tasks/send/index.ts": "import './prepare'\nexport function send(){}",
		"routes/home/logic/tasks/send/prepare.ts": "",
	};
	valid(t, files, config);
	invalid(
		t,
		"tasks",
		{ ...files, "routes/home/logic/tasks/send/index.ts": "export function send(){throw 1}" },
		config,
	);
});
test("Библиотеки, пути, формат и предел длины", (t) => {
	for (const [rule, file, source] of [
		["libs", "ui-kit/button.ts", ""],
		["libs", "libs/map/core/point.ts", "import '../adapters/hook'"],
		["libs", "utils/use.ts", "import '~/libs/map/core/data'"],
		["imports", "main.ts", "import './app/index.ts'"],
		["imports", "app/init.ts", "import '~/libs/map';\nimport './data'"],
		["naming", "utils/wrongName/index.ts", ""],
		["naming", "utils/example.ts", "void 1;\n".repeat(121)],
		["tasks", "tasks/load.ts", "import 'ui/core'"],
	])
		invalid(t, rule, { "libs/map/index.ts": "", [file]: source }, { uiImports: ["ui"] });
});
