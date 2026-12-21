import { join, within } from "../../../scripts/engine/tree.js";

export const match = (item) => within(item.file, "modules");
export function check(item, { config, scopes }, issue) {
	if (scopes.get(item.scope) !== "modules") return;
	if (item.file === join(item.scope, config.entry) || item.file === join(item.scope, config.view))
		issue(
			item.file,
			"Уберите общий index из модуля. Импортируйте нужную feature или component по папке.",
		);
	else if (!["features", "components", "routes", "tasks", "utils", "storages"].includes(item.kind))
		issue(item.file, "Проверьте состав модуля. Общие библиотеки и app принадлежат корню.");
}
export function finish({ files, scopes }, issue) {
	for (const item of files.values())
		for (const { to, line } of item.refs) {
			if (!to || scopes.get(to.scope) !== "modules" || within(item.file, to.scope)) continue;
			if (!["features", "components", "routes"].includes(to.kind))
				issue(
					item.file,
					"Этот файл нужен двум модулям. Перенесите общую часть в src или откройте её через component.",
					line,
				);
		}
}
