import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Задача использует контракт своего компонента", (t) => {
	valid(t, {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/logic/presenter.ts": "export function presenter(){}",
		"routes/a/types.ts": "export type X=string",
		"routes/a/logic/tasks/send.ts": "import type {X} from '../../types'\nexport function send(){}",
	});
});
test("Действия возвращают ошибку", (t) => {
	valid(t, { "tasks/load.ts": "export function load(){return {ok:false}}" });
	invalid(t, "tasks", { "tasks/load.ts": "throw new Error()\nexport function load(){}" });
});

test("Публичное действие соответствует имени файла и не управляет UI", (t) => {
	valid(t, { "tasks/save-filters/index.ts": "export const saveFilters=()=>({ok:true})" });
	for (const body of [
		"toast('ok')",
		"navigate('/')",
		"state.loading=true",
		"useData()",
		"data.subscribe(fn)",
	])
		invalid(t, "tasks", { "tasks/send.ts": `export function send(){${body}}` });
	invalid(t, "tasks", { "tasks/send.ts": "export function submit(){}" });
	invalid(t, "tasks", { "tasks/send.ts": "export function send(){};export function load(){}" });
});
