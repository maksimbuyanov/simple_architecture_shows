import { join, within } from "../../../scripts/engine/tree.js";

export function prepare({ scopes, children }) {
	for (const parent of [...scopes.keys()])
		for (const dir of children(join(parent, "flows"))) scopes.set(dir, "flows");
}
export const match = (item, { scopes }) => scopes.get(item.scope) === "flows";
export function check(item, { config }, issue) {
	if (item.file === join(item.scope, config.entry)) return;
	if (!["routes", "components", "storages", "tasks", "utils"].includes(item.parts[0]))
		issue(item.file, "Разместите шаг в routes/, общие ресурсы рядом с routes/.");
}
export function finish({ scopes, config, files, children }, issue) {
	for (const [dir, kind] of scopes) {
		if (kind !== "flows") continue;
		const index = join(dir, config.entry);
		if (!files.has(index)) issue(index, "Добавьте публичный вход flow.");
		if (children(join(dir, "routes")).length < 2)
			issue(dir, "Объедините минимум два шага в routes/.");
	}
	for (const item of files.values())
		for (const { to, path, line } of item.refs) {
			if (!to || !match(to, { scopes }) || within(item.file, to.scope)) continue;
			if (path !== to.scope || item.kind !== "app")
				issue(item.file, `Подключите сценарий целиком из app через ${to.scope}.`, line);
		}
}
