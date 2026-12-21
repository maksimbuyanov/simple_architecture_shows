import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Границы прямого ребёнка", (t) => {
	valid(t, {
		"routes/a/index.tsx": "import './card'\nexport function A(){return null}",
		"routes/a/card/index.tsx": "export function Card(){return null}",
	});
	invalid(t, "components", {
		"routes/a/index.tsx": "import './card/types'\nexport function A(){return null}",
		"routes/a/card/index.tsx": "export function Card(){return null}",
		"routes/a/card/types.ts": "",
	});
});

test("Для components нужен разрешённый импорт значения из нижней View", (t) => {
	const files = {
		"routes/a/index.tsx": "import './components/title'\nexport function A(){return null}",
		"routes/a/components/title/index.tsx": "export function Title(){return null}",
		"routes/a/card/index.tsx":
			"import { Title as Heading } from '~/routes/a/components/title'\nexport const Card=()=> <Heading/>",
	};
	valid(t, files);
	for (const code of [
		"",
		"import '~/routes/a/components/title'",
		"import {Title} from '~/routes/a/components/title'",
		"import type {Title} from '~/routes/a/components/title'",
		"import '~/routes/a/components/title/types'",
	])
		invalid(t, "components", { ...files, "routes/a/card/index.tsx": code }, {}, /не используют/);
	invalid(
		t,
		"components",
		{
			...files,
			"routes/a/components/button/index.tsx":
				"import { Title as Heading } from '~/routes/a/components/title'\nexport const Card=()=> <Heading/>",
			"routes/a/card/index.tsx": "export function Card(){return null}",
		},
		{},
		/другому component/,
	);
});
test("Вложенный View может подключить соседа, но не чужой внутренний файл", (t) => {
	const files = {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/item/index.tsx": "export function Item(){return null}",
		"routes/a/card/index.tsx": "import '~/routes/a/item'\nexport function Card(){return null}",
	};
	valid(t, files);
	invalid(t, "components", {
		...files,
		"routes/a/item/icon/index.tsx": "export function Icon(){return null}",
		"routes/a/card/index.tsx": "import '~/routes/a/item/icon'\nexport function Card(){return null}",
	});
});
test("View допускает map и условный рендер, запрещает обработчики, вычисления и hooks", (t) => {
	valid(t, {
		"routes/a/index.tsx":
			"export const Page=({rows})=>rows.map(row=>row.ok?<b>{row.text}</b>:null)",
	});
	for (const expr of [
		"<button onClick={()=>send()}/>",
		"useState(0)",
		"a + b",
		"items.filter(Boolean)",
	])
		invalid(t, "components", { "routes/a/index.tsx": `export default ()=>${expr}` });
	invalid(t, "components", {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/types.ts": "export const x=load()",
	});
});

test("CSS не обращается к стилям соседней ветки", (t) => {
	const files = {
		"routes/a/index.tsx": "import './style.css'\nexport function A(){return null}",
		"routes/a/style.css": "",
		"routes/a/card/index.tsx": "export function Card(){return null}",
		"routes/a/card/style.css": "",
	};
	valid(t, files);
	for (const css of [
		"@import './card/style.css';",
		".x {composes: color from './card/style.css';}",
	])
		invalid(t, "access", { ...files, "routes/a/style.css": css });
});

test("Вход View действительно экспортирует функцию", (t) => {
	invalid(t, "components", { "routes/a/index.tsx": "export default 1" }, {}, /Экспортируйте/);
	valid(t, {
		"routes/a/index.tsx":
			"import {usePresenter as useData} from './logic/presenter'\nexport default ()=> <p>{useData()}</p>",
		"routes/a/logic/presenter.ts": "export function usePresenter(){return 'ok'}",
	});
});
