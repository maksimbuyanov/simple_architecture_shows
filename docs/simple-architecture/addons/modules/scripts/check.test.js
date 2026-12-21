import test from "node:test";
import { invalid, valid } from "../../../scripts/engine/fixtures.js";

test("Домен без общего index", async (t) => {
	const config = { addons: ["modules"] };
	await valid(
		t,
		{
			"modules/auth/routes/login/index.tsx": "",
			"modules/auth/features/otp/index.tsx": "",
			"modules/auth/tasks/send.ts": "",
		},
		config,
	);
	await invalid(t, "modules", { "modules/auth/index.ts": "export * from './tasks/send'" }, config);
});
