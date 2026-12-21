import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

test("Кастомный формат имени", (t) => {
	const config = { filePattern: "^[a-zA-Z]+$" };
	valid(t, { "utils/parseData.ts": "" }, config);
	invalid(t, "naming", { "utils/parse-data.ts": "" }, config);
});

test("Имена файлов и папок можно настроить отдельно", (t) => {
	const config = { filePattern: "camelCase", folderPattern: "snake_case" };
	valid(t, { "utils/price_format/index.ts": "", "utils/price_format/getPrice.ts": "" }, config);
	invalid(t, "naming", { "utils/price-format/getPrice.ts": "" }, config);
	invalid(t, "naming", { "utils/price_format/get_price.ts": "" }, config);
});
