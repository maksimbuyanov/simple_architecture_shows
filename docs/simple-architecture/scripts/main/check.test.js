import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Запуск подключает приложение", async (t) => {
	const config = {};
	await valid(t, { "main.ts": 'import "./app"' }, config);
	await invalid(t, "main", { "main.ts": 'import "./pages/a"' }, config);
});
