import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Файл presenter.ts может экспортировать хук", (t) => {
	valid(t, {
		"routes/a/index.tsx": "import './logic/presenter'\nexport function A(){return null}",
		"routes/a/logic/presenter.ts": "export function usePresenter(){}",
	});
	invalid(t, "logic", {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/logic/usePresenter.ts": "",
	});
});

test("Presenter экспортирует функцию и делегирует запись task", (t) => {
	const files = {
		"routes/a/index.tsx": "import './logic/presenter'\nexport function A(){return null}",
		"routes/a/storages/data.ts": "export const data={loading:false,items:[]}",
	};
	const presenter = (body) => ({
		...files,
		"routes/a/logic/presenter.ts": `import {data as store} from '../storages/data'\n${body}`,
	});
	valid(
		t,
		presenter(
			"export const usePresenter=()=>{store.loading=true; store.status=ok?'success':'error'}",
		),
	);
	for (const code of [
		"export function load(){}",
		"export const presenter=0",
		"export function presenter(){store.items=[]}",
		"export function presenter(){store.items.push(1)}",
	])
		invalid(t, "logic", presenter(code));
});
