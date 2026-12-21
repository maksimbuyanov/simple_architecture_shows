import assert from "node:assert/strict";
import test from "node:test";
import { inspect, invalid, valid } from "../../../scripts/engine/fixtures.js";

test("У страницы две композиции", (t) => {
	valid(t, {
		"routes/a/index.tsx": "import './mobile'\nimport './desktop'\nexport function A(){return null}",
		"routes/a/desktop/index.tsx": "export function Desktop(){return null}",
		"routes/a/mobile/index.tsx": "export function Mobile(){return null}",
	});
	invalid(t, "byDevice", {
		"routes/a/index.tsx": "export function A(){return null}",
		"routes/a/mobile/index.tsx": "export function Mobile(){return null}",
	});
});

test("Общий router не обязателен при двух версиях", (t) => {
	const files = {
		"main.ts": "import './app'",
		"libs/.keep": "",
		"app/styles.css": "",
		"app/index.tsx": "import './router/mobile'\nimport './router/desktop'\nimport './styles.css'",
		"app/router/mobile/index.ts": "import '~/routes/a'",
		"app/router/desktop/index.ts": "import '~/routes/a'",
		"routes/a/index.tsx": "export function A(){return null}",
	};
	const { errors } = inspect(t, files);
	assert.deepEqual(errors, []);
	invalid(t, "byDevice", { ...files, "app/router/desktop/index.ts": "import '../mobile'" });
});

test("Владелец подключает обе версии", (t) => {
	invalid(
		t,
		"byDevice",
		{
			"routes/a/index.tsx": "export const A=()=>null",
			"routes/a/desktop/index.tsx": "export const Desktop=()=>null",
			"routes/a/mobile/index.tsx": "export const Mobile=()=>null",
		},
		{},
		/Подключите версию/,
	);
});
