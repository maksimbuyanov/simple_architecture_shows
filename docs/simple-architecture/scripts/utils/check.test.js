import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Чистые зависимости", async (t) => {
	const config = {};
	await valid(t, { "utils/parse.ts": "import type {Data} from '~/storages/data'" }, config);
	await invalid(t, "utils", { "utils/parse.ts": "import '~/storages/data'" }, config);
});
