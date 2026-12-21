import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Задача использует контракт своего компонента", async (t) => {
	await valid(t, {
		"pages/a/index.tsx": "",
		"pages/a/types.ts": "export type X=string",
		"pages/a/logic/tasks/send.ts": "import type {X} from '../../types'",
	});
});
test("Действия возвращают ошибку", async (t) => {
	const config = {};
	await valid(t, { "tasks/load.ts": "export function load(){return {ok:false}}" }, config);
	await invalid(t, "tasks", { "tasks/load.ts": "throw new Error()" }, config);
});
