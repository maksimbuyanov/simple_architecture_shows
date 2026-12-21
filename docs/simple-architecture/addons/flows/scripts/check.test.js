import test from "node:test";
import { invalid, valid } from "../../../scripts/engine/fixtures.js";

test("У сценария есть два шага", (t) => {
	valid(t, {
		"flows/kyc/index.ts": "export * from './routes/email'\nexport * from './routes/phone'",
		"flows/kyc/routes/email/index.tsx": "export function Email(){return null}",
		"flows/kyc/routes/phone/index.tsx": "export function Phone(){return null}",
	});
	invalid(t, "flows", {
		"flows/kyc/index.ts": "",
		"flows/kyc/routes/start/index.tsx": "export function Start(){return null}",
	});
});

test("Index подключает каждый шаг и не публикует данные", (t) => {
	const files = {
		"flows/f/index.ts": "import './routes/a'\nimport './routes/b'",
		"flows/f/routes/a/index.tsx": "export function A(){return null}",
		"flows/f/routes/b/index.tsx": "export function B(){return null}",
		"flows/f/storages/data.ts": "",
	};
	valid(t, files);
	invalid(
		t,
		"flows",
		{ ...files, "flows/f/index.ts": "import './routes/a'" },
		{},
		/Подключите шаг/,
	);
	invalid(
		t,
		"flows",
		{
			...files,
			"flows/f/index.ts": `${files["flows/f/index.ts"]}\nexport * from './storages/data'`,
		},
		{},
		/собственные шаги/,
	);
	invalid(t, "flows", { ...files, "app/index.tsx": "import '~/flows/f'" });
});
