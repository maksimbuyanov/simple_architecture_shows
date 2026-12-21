import { isRouter } from "../access/check.js";
import { join } from "../engine/tree.js";

export const match = (item) => item.kind === "routes";
export function check(item, { scopes }, issue) {
	for (const { to, line, outside } of item.refs) {
		if (!to || outside) continue;
		if (
			![
				"routes",
				"components",
				"features",
				"tasks",
				"logic",
				"utils",
				"storages",
				"libs",
				"app",
				"main",
			].includes(to.kind) &&
			!to.scope
		)
			issue(item.file, `Используйте общие слои или публичную библиотеку вместо ${to.kind}.`, line);
		if (to.kind === "routes" && item.entity !== to.entity)
			issue(
				item.file,
				`Route ${item.entity} импортирует ${to.entity}. Вынесите общий код за пределы обоих routes.`,
				line,
			);
		if (scopes.get(to.scope) === "flows" && item.scope !== to.scope)
			issue(item.file, "Flows подключает App. Вынесите переиспользуемую часть из flow.", line);
	}
}
export function finish(ctx, issue) {
	const { files, config, children, scopes, dirs } = ctx;
	if (dirs.has("pages"))
		issue(
			"pages",
			`Папка ${config.source}/pages запрещена. Перенесите экраны в ${config.source}/routes и обновите импорты.`,
		);
	for (const [scope, kind] of scopes) {
		const folders = kind === "flows" ? ["routes"] : config.pageFolders;
		for (const folder of folders)
			for (const dir of children(join(scope, folder))) {
				const entry = join(dir, config.view);
				if (!files.has(entry)) issue(entry, "Создайте точку входа route.");
			}
	}
	for (const item of files.values()) {
		if (match(item)) continue;
		for (const { to, line, path } of item.refs) {
			if (to?.kind !== "routes") continue;
			const ownFlow =
				scopes.get(item.scope) === "flows" &&
				item.scope === to.scope &&
				item.file === join(item.scope, config.entry);
			const app = isRouter(item, ctx) && scopes.get(to.scope) !== "flows";
			if (!(ownFlow || app) || path !== to.entity)
				issue(item.file, "Подключайте route по папке из app или через index своего flow.", line);
		}
	}
}
