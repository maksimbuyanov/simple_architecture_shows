import test from "node:test";
import { invalid, valid } from "../engine/fixtures.js";

const alerts = {
	"features/alerts/index.ts": `export { Alerts } from "./components/alerts"
export { addAlert } from "./tasks/add-alert"
export { useAlerts } from "./storages/queue"`,
	"features/alerts/components/alerts/index.tsx":
		"import './logic/presenter'\nexport function Alerts(){return null}",
	"features/alerts/components/alerts/logic/presenter.ts":
		"import '../../../storages/queue'\nexport function presenter(){}",
	"features/alerts/tasks/add-alert.ts": "import '../storages/queue'\nexport function addAlert(){}",
	"features/alerts/storages/queue.ts": "",
	"app/index.tsx":
		"import { Alerts } from '~/features/alerts'\n\nimport './router'\nimport './styles.css'",
	"routes/catalog/index.tsx": "import './logic/presenter'\nexport function Catalog(){return null}",
	"routes/catalog/logic/presenter.ts":
		"import { addAlert, useAlerts } from '~/features/alerts'\nexport function presenter(){}",
};

test("Публичный index feature отделён от View", (t) => {
	valid(t, alerts);
	invalid(t, "features", { "features/alerts/index.tsx": "export function Alerts(){return null}" });
	invalid(t, "features", { ...alerts, "features/alerts/components/link/types.ts": "" });
});

test("Внешние импорты идут через index, внутренние обходят его", (t) => {
	for (const path of ["tasks/add-alert", "storages/queue", "components/alerts"])
		invalid(t, "features", { ...alerts, "app/index.tsx": `import '~/features/alerts/${path}'` });
	invalid(t, "features", { ...alerts, "features/alerts/logic.ts": "import '~/features/alerts'" });
});

test("Внутри feature применяются проверки tasks, storages и utils", (t) => {
	for (const [layer, code] of [
		["tasks", "throw 1"],
		["storages", "import '../tasks/add-alert'"],
		["utils", "import '../storages/queue'"],
	])
		invalid(t, layer, { ...alerts, [`features/alerts/${layer}/sample.ts`]: code });
});

test("Публичный index не исполняет код и не переиздаёт внутренности", (t) => {
	for (const code of [
		"initialize()",
		"export * from './tasks/add-alert'",
		"export {usePresenter} from './components/alerts/logic/presenter'",
		"export {Other} from '~/features/other'",
		"export default 1",
	])
		invalid(
			t,
			"features",
			{ ...alerts, "features/alerts/index.ts": code },
			{},
			/реэкспорты|Публикуйте/,
		);
});
test("Роль экспорта сохраняется при переименовании", (t) => {
	const files = {
		...alerts,
		"features/alerts/index.ts":
			alerts["features/alerts/index.ts"] +
			"\nexport { addAlert as Button } from './tasks/add-alert'",
	};
	for (const code of [
		"import {Button as Alerts} from '~/features/alerts'",
		"import {useAlerts} from '~/features/alerts'",
		"import * as API from '~/features/alerts'",
		"import {Missing} from '~/features/alerts'",
	])
		invalid(t, "features", { ...files, "app/index.tsx": code });
	invalid(t, "features", {
		...files,
		"routes/catalog/logic/presenter.ts": "import {Alerts} from '~/features/alerts'",
	});
});

test("Task feature не видит приватные данные вложенного UI", (t) => {
	invalid(t, "features", {
		...alerts,
		"features/alerts/components/alerts/card/index.tsx": "export function Card(){return null}",
		"features/alerts/components/alerts/card/tasks/load.ts": "export function load(){}",
		"features/alerts/tasks/add-alert.ts":
			"import '../components/alerts/card/tasks/load'\nexport function addAlert(){}",
	});
});
