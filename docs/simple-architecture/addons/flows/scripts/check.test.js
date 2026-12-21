import test from "node:test";
import { invalid, valid } from "../../../scripts/engine/fixtures.js";

test("У сценария есть два шага", async (t) => {
	const config = { addons: ["flows"] };
	await valid(
		t,
		{
			"flows/kyc/index.ts": "export * from './routes/email'",
			"flows/kyc/routes/email/index.tsx": "",
			"flows/kyc/routes/phone/index.tsx": "",
		},
		config,
	);
	await invalid(
		t,
		"flows",
		{ "flows/kyc/index.ts": "", "flows/kyc/routes/start/index.tsx": "" },
		config,
	);
});
