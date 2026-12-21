import { join, within } from "../../../scripts/engine/tree.js";

export function prepare({ children, scopes }) {
	for (const dir of children("modules")) scopes.set(dir, "modules");
}
export const match = (item) => within(item.file, "modules");
export function check(item, { config, scopes }, issue) {
	if (scopes.get(item.scope) !== "modules") return;
	if (item.file === join(item.scope, config.entry) || item.file === join(item.scope, config.view))
		issue(item.file, "Не объединяйте домен в index. Используйте публичные входы его сущностей.");
	else if (!["features", "components", "pages", "tasks", "utils", "storages"].includes(item.kind))
		issue(item.file, "Проверьте состав модуля. Общие библиотеки и app принадлежат корню.");
}
export function finish({ files, scopes }, issue) {
	for (const item of files.values())
		for (const { to, line } of item.refs) {
			if (!to || scopes.get(to.scope) !== "modules" || within(item.file, to.scope)) continue;
			if (!["features", "components", "pages"].includes(to.kind))
				issue(
					item.file,
					"Оставьте ресурсы домена внутри модуля или поднимите к общему владельцу.",
					line,
				);
		}
}
