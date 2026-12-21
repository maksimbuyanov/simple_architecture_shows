import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Имя файла отражает одну публичную функцию или общую тему нескольких", (t) => {
	const one = "const trim = s => s.trim()\nexport const parseDateRange = s => trim(s).split('/')";
	const both = `${one}\nexport function formatDateRange(range) { return range.join('/') }`;
	valid(t, { "utils/parse-date-range.ts": one });
	invalid(t, "utils", { "utils/date-range.ts": one }, {}, /Согласуйте имя/);
	valid(t, { "utils/date-range.ts": both });
	invalid(t, "utils", { "utils/parse-date-range.ts": both }, {}, /только одну/);
	invalid(t, "utils", { "utils/format-date-range.ts": both }, {}, /только одну/);
});

test("Одинаковые преобразования независимых сценариев допустимы", (t) => {
	valid(t, {
		"libs/shows-api/index.ts": "export function search(query){}",
		"tasks/search-shows/index.ts": `import { search } from '~/libs/shows-api'

import { normalizeQuery } from './normalize-query'
export function searchShows(query) { return search(normalizeQuery(query)) }`,
		"tasks/search-shows/normalize-query.ts": "export const normalizeQuery = s => s.trim()",
		"storages/collection.ts": "export const collection = { title: '' }",
		"tasks/save-title/index.ts": `import { collection } from '~/storages/collection'

import { formatTitle } from './format-title'
export function saveTitle(title) { collection.title = formatTitle(title) }`,
		"tasks/save-title/format-title.ts": "export const formatTitle = s => s.trim()",
	});
});

test("Чистые зависимости", (t) => {
	valid(t, {
		"storages/data.ts": "export type Data=string",
		"utils/parse.ts": "import type {Data} from '~/storages/data'",
	});
	invalid(t, "utils", { "utils/parse.ts": "import '~/storages/data'" });
});

test("Только общий hook ветки получает доступ к tasks и storages", (t) => {
	const files = {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/tasks/search.ts": "export function search(){}",
	};
	valid(t, {
		...files,
		"routes/a/utils/use-search.ts":
			"import {search} from '../tasks/search'\nexport function useSearch(){return search}",
	});
	invalid(t, "utils", { ...files, "routes/a/utils/format.ts": "import '../tasks/search'" });
	invalid(t, "utils", { "utils/format.ts": "export const format=()=>toast('ok')" });
});
test("Единственная task владеет приватным помощником", (t) => {
	const files = {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/logic/presenter.ts": "export function presenter(){}",
		"routes/a/logic/tasks/send.ts": "import '../utils/format'\nexport function send(){}",
		"routes/a/logic/utils/format.ts": "export function format(){}",
	};
	invalid(t, "utils", files, {}, /Единственный/);
	valid(t, {
		...files,
		"routes/a/logic/tasks/load.ts": "import '../utils/format'\nexport function load(){}",
	});
});

test("Исключение для hooks не действует в feature и приватных utils", (t) => {
	for (const file of [
		"utils/use-search.ts",
		"features/alerts/utils/use-search.ts",
		"routes/a/logic/utils/use-search.ts",
	])
		invalid(
			t,
			"utils",
			{ "routes/a/index.tsx": "export const A=()=>null", [file]: "export function useSearch(){}" },
			{},
			/общий hook/,
		);
});
