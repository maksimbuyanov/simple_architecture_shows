import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Изоляция экранов", (t) => {
	valid(t, {
		"routes/home/index.tsx": "import './card'\nexport function Home(){return null}",
		"routes/home/card/index.tsx": "export function Card(){return null}",
	});
	invalid(t, "routes", {
		"routes/home/index.tsx": "import '~/routes/about'\nexport function Home(){return null}",
		"routes/about/index.tsx": "export function About(){return null}",
	});
});

test("Presenter видит общие tasks предка, а приватные остаются в его logic", (t) => {
	const child = "routes/catalog/search-bar/logic/presenter.ts";
	const files = {
		"routes/catalog/index.tsx": "import './search-bar'\nexport function Catalog(){return null}",
		"routes/catalog/tasks/search-shows.ts": "export function searchShows(){}",
		"routes/catalog/logic/presenter.ts": "export function presenter(){}",
		"routes/catalog/logic/tasks/restore-filters.ts": "export function restoreFilters(){}",
		"routes/catalog/search-bar/index.tsx":
			"import './logic/presenter'\nexport function SearchBar(){return null}",
	};
	valid(t, {
		...files,
		[child]: "import '~/routes/catalog/tasks/search-shows'\nexport function presenter(){}",
	});
	invalid(t, "logic", {
		...files,
		[child]: "import '~/routes/catalog/logic/tasks/restore-filters'",
	});
});

test("Папка pages запрещена только в корне исходников", (t) => {
	valid(t, {
		"routes/catalog/index.tsx": "export function Catalog(){return null}",
		"routes/catalog/pages/index.tsx": "export function Pages(){return null}",
	});
	invalid(
		t,
		"routes",
		{
			"pages/catalog/index.tsx": "export function Catalog(){return null}",
			"routes/home/index.tsx": "export function Home(){return null}",
		},
		{},
		/pages.*routes/,
	);
	invalid(t, "routes", { "pages/.keep": "" }, {}, /pages.*routes/);
});

test("Изоляция одноимённых routes в корне, модулях и шагах flow", (t) => {
	const roots = [
		"routes/a",
		"modules/auth/routes/a",
		"modules/pay/routes/a",
		"flows/check/routes/a",
		"modules/auth/flows/check/routes/a",
	];
	const files = Object.fromEntries(
		roots.flatMap((root) => [
			[`${root}/index.tsx`, ""],
			[`${root}/card/index.tsx`, ""],
			[`${root}/tasks/load.ts`, "export function load(){}"],
		]),
	);
	for (const from of roots)
		for (const to of roots) {
			if (from === to) continue;
			for (const source of [
				`type Data=import('~/${to}/tasks/load').Data`,
				`import type {Data} from '~/${to}/tasks/load'`,
				`export * from '~/${to}'`,
				`import('~/${to}/card')`,
			])
				invalid(
					t,
					"routes",
					{ ...files, [`${from}/card/index.tsx`]: source },
					{},
					/Route .* импортирует/,
				);
		}
});
