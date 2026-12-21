import { readFileSync } from "node:fs";
import test from "node:test";
import { valid } from "./fixtures.js";

// Берём код прямо из справочника, чтобы пример и правило не менялись независимо.
function snippet(file, index = 0) {
	const text = readFileSync(new URL(`../../src/${file}`, import.meta.url), "utf8");
	const block = [...text.matchAll(/```tsx?\n([\s\S]*?)\n```/g)][index];
	if (!block) throw Error(`Не найден пример в ${file}`);
	return block[1];
}

test("Помощник из примера составной task допустим при единственном вызове", (t) => {
	const example = "tasks/task-name/README.md";
	valid(t, {
		"tasks/search-shows/index.ts": snippet(example),
		"tasks/search-shows/normalize-query.ts": snippet(example, 1),
		"libs/shows-api/index.ts": "export function search(){}",
		"storages/results.ts": "export const results={items:[]}",
	});
});

test("Документированные View, presenter, task и router работают вместе", (t) => {
	const page = "routes/page-name/";
	valid(t, {
		"main.ts": snippet("main.ts.md"),
		"libs/runtime/index.ts": "export function mount(){}",
		"app/router.ts": snippet("app/router.md"),
		"routes/favorites/index.tsx": "export function Favorites(){return null}",
		"routes/catalog/index.tsx": snippet(`${page}index.md`),
		"routes/catalog/types.ts": snippet(`${page}types.md`),
		"routes/catalog/logic/presenter.ts": snippet(`${page}logic/presenter.md`),
		"routes/catalog/tasks/search-shows.ts": snippet(`${page}tasks/README.md`),
		"routes/catalog/storages/filters.ts": "export function useFilters(){return {query:''}}",
		"routes/catalog/storages/results.ts": "export const results={items:[]}",
		"libs/ui-kit/index.ts": "export function Button(){return null}",
		"libs/shows-api/index.ts": "export function search(){}",
	});
});

test("Примеры публичной feature и шагов flow соблюдают границы", (t) => {
	valid(t, {
		"features/alerts/index.ts": snippet("features/feature-name/index.md"),
		"features/alerts/components/alerts/index.tsx": "export function Alerts(){return null}",
		"features/alerts/components/link/index.tsx": "export function Link(){return null}",
		"features/alerts/tasks/add-alert.ts": snippet("features/feature-name/tasks/README.md"),
		"features/alerts/storages/queue.ts":
			"export const queue={items:[]}; export function useAlerts(){}",
		"features/alerts/utils/format-message.ts": "export const formatMessage=x=>x",
		"app/router.ts": "import {verifyEmail} from '~/flows/verify-email'",
		"flows/verify-email/index.ts": snippet("flows/flow-name/index.md"),
		"flows/verify-email/routes/email/index.tsx": "export function Email(){return null}",
		"flows/verify-email/routes/confirm/index.tsx": "export function Confirm(){return null}",
	});
});
