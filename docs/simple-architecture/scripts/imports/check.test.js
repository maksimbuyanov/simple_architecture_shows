import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Доступ к внешним контрактам ограничен библиотекой и полным сегментом пути", async (t) => {
	const config = { librarySources: { "libs/client": ["../service/contract"] } };
	await valid(
		t,
		{ "libs/client/index.ts": "export * from '../../../service/contract/types'" },
		config,
	);
	await invalid(
		t,
		"imports",
		{ "libs/other/index.ts": "export * from '../../../service/contract/types'" },
		config,
	);
	await invalid(
		t,
		"imports",
		{ "libs/client/index.ts": "export * from '../../../service/contract-old/types'" },
		config,
	);
});
test("Пакет разрешается по полному сегменту", async (t) => {
	const config = { globalImports: ["kit"] };
	await valid(t, { "logic/init.ts": "import 'kit/sub'" }, config);
	await invalid(t, "imports", { "logic/init.ts": "import 'kit-other'" }, config);
});
