import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Запуск подключает приложение", (t) => {
	valid(t, { "main.ts": 'import "./app"' });
	invalid(t, "main", { "main.ts": 'import "./routes/a"' });
});

test("Нужен один запуск с обращением к App", (t) => {
	invalid(t, "main", { "main.ts": "import type {App} from './app'" });
	invalid(
		t,
		"main",
		{ "main.ts": "import './app'", "main.tsx": "import './app'" },
		{},
		/один файл/,
	);
});
