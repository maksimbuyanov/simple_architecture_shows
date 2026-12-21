import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Публичный вход и независимое ядро", (t) => {
	const config = { uiImports: ["ui"] };
	valid(
		t,
		{ "libs/api/index.ts": "export * from './core/load'", "libs/api/core/load.ts": "import 'net'" },
		config,
	);
	invalid(
		t,
		"libs",
		{ "libs/api/index.ts": "", "libs/api/core/load.ts": "import 'ui/router'" },
		config,
	);
});

test("UI Kit доступен целиком и по имени UI-примитива", (t) => {
	const files = {
		"libs/ui-kit/index.ts": "export { Button } from './button'",
		"libs/ui-kit/button/index.tsx": "export function Button() { return null }",
		"routes/catalog/index.tsx":
			"import { Button } from '~/libs/ui-kit/button'\nexport function Catalog(){return null}",
		"routes/auth/index.tsx":
			"import { Button } from '~/libs/ui-kit'\nexport function Auth(){return null}",
	};
	valid(t, files);
	for (const path of ["ui-kit/button/logic/presenter", "ui-kit/core", "api/button"])
		invalid(t, "libs", { ...files, "app/index.tsx": `import '~/libs/${path}'` });
});

test("Циклы и скрытая зависимость core через utils", (t) => {
	const files = {
		"libs/net/index.ts": "export { load } from './core/load'",
		"libs/net/core/load.ts": "import '../utils/format'",
		"libs/net/utils/format.ts": "import './other'",
		"libs/net/utils/other.ts": "",
	};
	valid(t, files);
	for (const code of ["import '../adapters/convert'", "import '../core/load'", "import 'react'"])
		invalid(
			t,
			"libs",
			{ ...files, "libs/net/adapters/convert.ts": "", "libs/net/utils/other.ts": code },
			{ uiImports: ["react"] },
			/независимые/,
		);
	invalid(
		t,
		"libs",
		{
			...files,
			"libs/net/adapters/convert.ts": "import '../utils/other'",
			"libs/net/utils/other.ts": "import '../adapters/convert'",
		},
		{},
		/Цикл/,
	);
});
