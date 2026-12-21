import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Кастомный формат имени", async (t) => {
	const config = { filePattern: "^[a-zA-Z]+$" };
	await valid(t, { "utils/parseData.ts": "" }, config);
	await invalid(t, "naming", { "utils/parse-data.ts": "" }, config);
});
