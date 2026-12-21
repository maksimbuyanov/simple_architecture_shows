import assert from "node:assert/strict";
import test from "node:test";

import { createProject, writeFixture } from "../../tests/fixtures.js";
import { checkLevels } from "./level.js";
import { pageRoots, sharedRoots } from "./page-imports.js";

function fixture(t, code) {
	const root = createProject(t);
	writeFixture(root, "src/routes/shows-search/index.tsx", code);
	writeFixture(root, "src/routes/flags/index.tsx", "");
	return root;
}

test("Соседняя страница закрыта через alias, относительный путь, реэкспорт, import и require", (t) => {
	const root = fixture(
		t,
		`import "~/routes/flags";
 import "../flags/logic/private";
 export * from "./../flags";
 import("~/routes/flags/index?raw");
 require("../flags");
 import "react";`,
	);
	pageRoots.set("shows-search", ["src/routes/flags"]);
	t.after(() => pageRoots.delete("shows-search"));
	assert.deepEqual(
		checkLevels(root)
			.filter((e) => e.rule === "page-isolation")
			.map((e) => e.line),
		[1, 2, 3, 4, 5],
	);
});

test("Разрешения ограничены границей каталога, backend закрыт вместе с contract", (t) => {
	const root = fixture(
		t,
		`import "~/libs/ui";
 import "~/libs-other/ui";
 import "~/backend/contract/entities";
 import "~/backend/service";
 import "~/utils/../app";
 import "~/storages/user";
 import "~/logic/useUser";
 import "~/utils/format";
 import "react";`,
	);
	assert.deepEqual(
		checkLevels(root).map((e) => [e.rule, e.line]),
		[2, 3, 4, 5].map((line) => ["page-roots", line]),
	);
});

test("Индивидуальный список можно расширить или сузить для одной страницы", (t) => {
	const root = fixture(t, 'import "~/reports/data";\nimport "~/libs/ui";');
	writeFixture(root, "src/routes/flags/index.tsx", 'import "~/reports/data";');
	pageRoots.set("shows-search", [...sharedRoots, "src/reports"]);
	t.after(() => pageRoots.delete("shows-search"));
	assert.deepEqual(
		checkLevels(root).map((e) => e.file),
		["src/routes/flags/index.tsx"],
	);
	pageRoots.set("shows-search", ["src/reports"]);
	assert.deepEqual(
		checkLevels(root, "src/routes/shows-search").map((e) => e.line),
		[2],
	);
});

test("Относительные импорты разрешены на своём уровне, для ресурсов предка нужен ~/", (t) => {
	const root = fixture(
		t,
		`import "./logic/usePresenter";
 import "./child";
 import "~/libs/ui";
 import "~/routes/shows-search/utils/format";
 import "../../utils/date";`,
	);
	writeFixture(
		root,
		"src/routes/shows-search/logic/usePresenter.ts",
		'import "./helper?raw";\nimport "~/routes/shows-search/types";',
	);
	writeFixture(
		root,
		"src/routes/shows-search/tasks/load.ts",
		'import "../types";',
	);
	writeFixture(
		root,
		"src/routes/shows-search/child/index.tsx",
		'import "../storages/x";',
	);
	assert.deepEqual(
		checkLevels(root).map((e) => e.expected),
		["./utils/format", "~/utils/date", "~/routes/shows-search/storages/x"],
	);
});

test("Имя дочернего компонента произвольно. Презентер использует типы и задачи своего компонента", (t) => {
	const root = fixture(t, 'import "./custom-box";');
	const dir = "src/routes/shows-search/custom-box";
	writeFixture(root, `${dir}/index.tsx`, 'import "./logic/usePresenter";');
	writeFixture(
		root,
		`${dir}/logic/usePresenter.ts`,
		'import type { Row } from "../types";\nimport "./tasks/load";\nimport "./utils/format";',
	);
	assert.deepEqual(checkLevels(root), []);
	writeFixture(
		root,
		`${dir}/logic/usePresenter.ts`,
		'import "../../storages/data";',
	);
	assert.deepEqual(
		checkLevels(root).map((e) => e.expected),
		["~/routes/shows-search/storages/data"],
	);
});
test("Типы из libs/backend-client/types разрешены. Даже индивидуальный список не открывает backend", (t) => {
	const root = fixture(
		t,
		'import type { Show } from "~/libs/backend-client/types";\nimport type { User } from "~/backend/contract/entities";',
	);
	pageRoots.set("shows-search", ["src/backend", "src/libs"]);
	t.after(() => pageRoots.delete("shows-search"));
	assert.deepEqual(
		checkLevels(root).map((e) => [e.rule, e.line]),
		[["page-roots", 2]],
	);
});

test("Странице доступен публичный вход фичи, внутренности и внешний backend закрыты", (t) => {
	const root = fixture(t, `import "~/features/session";
import "~/features/session/storages/user";
import "../../../backend/contract/entities";`);
	assert.deepEqual(
		checkLevels(root).filter((e) => e.rule === "page-roots").map((e) => e.line),
		[2, 3],
	);
});
