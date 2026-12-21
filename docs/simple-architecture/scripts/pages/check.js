import { join } from "../engine/tree.js";

export const match = (item) => item.kind === "pages";
export function check(item, { scopes }, issue) {
	for (const { to, line, outside } of item.refs) {
		if (!to || outside) continue;
		if (
			![
				"pages",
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
		if (to.kind === "pages" && item.entity !== to.entity)
			issue(item.file, "Страницы изолированы. Поднимите общую часть к владельцу экранов.", line);
		if (scopes.get(to.scope) === "flows" && item.scope !== to.scope)
			issue(item.file, "Сценарии подключает app. Вынесите переиспользуемую часть из flow.", line);
	}
}
export function finish({ files, config, children, scopes }, issue) {
	for (const [scope, kind] of scopes) {
		const folders = kind === "flows" ? ["routes"] : config.pageFolders;
		for (const folder of folders)
			for (const dir of children(join(scope, folder))) {
				const entry = join(dir, config.view);
				if (!files.has(entry)) issue(entry, "Создайте точку входа страницы.");
			}
	}
	for (const item of files.values()) {
		if (match(item)) continue;
		for (const { to, line, path } of item.refs) {
			if (to?.kind !== "pages") continue;
			const ownFlow =
				scopes.get(item.scope) === "flows" &&
				item.scope === to.scope &&
				item.file === join(item.scope, config.entry);
			const app = item.kind === "app" && scopes.get(to.scope) !== "flows";
			if (!(ownFlow || app) || path !== to.entity)
				issue(item.file, "Подключайте страницу по папке из app или точки входа её flow.", line);
		}
	}
}
