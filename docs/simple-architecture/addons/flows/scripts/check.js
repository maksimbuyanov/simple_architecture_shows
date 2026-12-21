import { isRouter } from "../../../scripts/access/check.js";
import { join, within } from "../../../scripts/engine/tree.js";

export const match = (item, { scopes }) => scopes.get(item.scope) === "flows";
export function check(item, { config, children }, issue) {
	if (item.file === join(item.scope, config.entry)) {
		const steps = new Set(children(join(item.scope, "routes")));
		for (const { to, path, line, typeOnly } of item.refs) {
			if (to?.kind === "libs") continue;
			if (to?.kind === "routes" && to.scope === item.scope && path === to.entity) {
				if (!typeOnly) steps.delete(path);
			} else
				issue(item.file, "В index flow подключайте только собственные шаги и API навигации.", line);
		}
		if (!item.failure)
			for (const step of steps)
				issue(item.file, `Подключите шаг ${step} через его публичный вход.`);
		return;
	}
	if (!["routes", "components", "storages", "tasks", "utils"].includes(item.parts[0]))
		issue(item.file, "Разместите шаг в routes/, общие ресурсы рядом с routes/.");
}
export function finish(ctx, issue) {
	const { scopes, config, files, children } = ctx;
	for (const [dir, kind] of scopes) {
		if (kind !== "flows") continue;
		const index = join(dir, config.entry);
		if (!files.has(index))
			issue(index, "Добавьте файл, через который app подключит шаги сценария.");
		if (children(join(dir, "routes")).length < 2)
			issue(dir, "Flow требует минимум два шага в routes/. Для одного экрана достаточно route.");
	}
	for (const item of files.values())
		for (const { to, path, line } of item.refs) {
			if (!to || !match(to, ctx)) continue;
			if (within(item.file, to.scope)) {
				if (to.file === join(to.scope, config.entry))
					issue(item.file, "Внутренние файлы flow не импортируют его index.", line);
			} else if (path !== to.scope || !isRouter(item, ctx))
				issue(item.file, `Подключите сценарий целиком из router через ${to.scope}.`, line);
		}
}
