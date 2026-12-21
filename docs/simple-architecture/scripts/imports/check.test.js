import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Доступ к внешним контрактам ограничен библиотекой и полным сегментом пути", (t) => {
	const config = { librarySources: { "libs/client": ["../service/contract"] } };
	valid(t, { "libs/client/index.ts": "export * from '../../../service/contract/types'" }, config);
	invalid(
		t,
		"imports",
		{ "libs/other/index.ts": "export * from '../../../service/contract/types'" },
		config,
	);
	invalid(
		t,
		"imports",
		{ "libs/client/index.ts": "export * from '../../../service/contract-old/types'" },
		config,
	);
});
test("Пакет разрешается по полному сегменту", (t) => {
	const config = { globalImports: ["kit"] };
	valid(t, { "logic/init.ts": "import 'kit/sub'" }, config);
	invalid(t, "imports", { "logic/init.ts": "import 'kit-other'" }, config);
});

test("Пакет интерфейса достаточно указать один раз", (t) => {
	const config = { uiImports: ["kit"] };
	valid(
		t,
		{ "routes/a/index.tsx": "import 'kit/button'\nexport function A(){return null}" },
		config,
	);
	invalid(t, "tasks", { "tasks/send.ts": "import 'kit/button'\nexport function send(){}" }, config);
	invalid(
		t,
		"libs",
		{ "libs/api/index.ts": "", "libs/api/core/load.ts": "import 'kit/button'" },
		config,
	);
});

test("Относительные пути на уровне, алиас между слоями и явные зависимости", (t) => {
	const files = {
		"routes/a/index.tsx": "import './card'\nexport function A(){return null}",
		"routes/a/card/index.tsx": "export function Card(){return null}",
	};
	valid(t, files);
	for (const code of [
		"import '~/routes/a/card'",
		"import './missing'",
		"import(name)",
		"import './card/index'",
	])
		invalid(t, "imports", { ...files, "routes/a/index.tsx": code });
	invalid(
		t,
		"imports",
		{
			"app/router.ts": "import '../routes/a'",
			"routes/a/index.tsx": "export function A(){return null}",
		},
		{},
		/другого уровня/,
	);
});
