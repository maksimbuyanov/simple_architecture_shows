import test from "node:test";
import { invalid, shell, valid } from "../engine/fixtures.js";

test("Обязательные файлы и папки корня", (t) => {
	valid(t, shell);
	for (const name of Object.keys(shell)) {
		const files = { ...shell };
		delete files[name];
		invalid(t, "structure", files);
	}
});
test("Проверяется весь состав, включая вложенные папки", (t) => {
	for (const file of [
		"unknown/index.ts",
		"modules/a/libs/.keep",
		"components/card/index.tsx",
		"app/providers/deep/key.ts",
		"routes/a/nested/types.ts",
		"routes/a/logic/tasks/send.ts",
		"routes/a/other.ts",
		"features/b/logic/other.ts",
		"tasks/load/prepare.ts",
		"storages/cart/utils.ts",
		"utils/save/more/helper.ts",
		"libs/ui-kit/button/internal.ts",
		"libs/api/private.ts",
		"libs/api/core/http/send.ts",
	])
		invalid(t, "structure", {
			...shell,
			"routes/a/index.tsx": "export function A(){return null}",
			"features/b/index.ts": "",
			"libs/api/index.ts": "",
			"libs/ui-kit/index.ts": "",
			[file]: "",
		});
});
