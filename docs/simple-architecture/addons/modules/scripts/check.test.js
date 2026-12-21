import test from "node:test";
import { invalid, valid } from "../../../scripts/engine/fixtures.js";

test("Домен без общего index", (t) => {
	valid(t, {
		"modules/auth/routes/login/index.tsx": "export function Login(){return null}",
		"modules/auth/features/otp/index.ts": "export {format} from './utils/format'",
		"modules/auth/features/otp/utils/format.ts": "export function format(){}",
		"modules/auth/tasks/send.ts": "export function send(){}",
	});
	invalid(t, "modules", { "modules/auth/index.ts": "export * from './tasks/send'" });
});
