import { join, within } from "../engine/tree.js";

import { checkView } from "./view.js";

export const match = (item) => item.ui;

function accessible(item, to, path) {
	if (item.owner === to.owner) return true;
	if (path === to.owner) {
		if (item.owner === to.parent) return true;
		if (
			to.parent &&
			item.owners.includes(to.parent) &&
			within(to.owner, join(to.parent, "components"))
		)
			return true;
		if (
			item.parent &&
			item.parent === to.parent &&
			!within(item.owner, join(item.parent, "components"))
		)
			return true;
	}
	return item.owners.includes(to.owner) && ["tasks", "storages", "utils"].includes(to.rest[0]);
}

export function check(item, { config }, issue) {
	const { file, owner, name, role } = item;
	if (!owner) return;
	if (/\.[jt]sx$/.test(name) && /\.[jt]sx$/.test(config.view) && name !== config.view)
		issue(file, `Поместите компонент в собственную папку с ${config.view}.`);
	if (role === "view") checkView(item, config, issue);
	if (name === config.view && item.privateLogic && item.role === "presenter")
		issue(file, "Вынесите представление из приватной logic/ к родительскому компоненту.");
	for (const { to, path, line, alias } of item.refs) {
		if (!to) continue;
		if (role === "view" && to.role === "tasks") issue(file, "Вызовите task из презентера.", line);
		if (!to.owner || item.entity !== to.entity) continue;
		if (!accessible(item, to, path))
			issue(
				file,
				"Используйте публичный вход прямого ребёнка, соседа или общий ресурс предка.",
				line,
			);
		else if (item.owner !== to.owner && item.owner !== to.parent && !alias)
			issue(file, `Для ресурса другого уровня используйте ${config.alias}/.`, line);
	}
}
export function finish({ files, config, children, scopes, incomplete }, issue) {
	for (const scope of scopes.keys())
		for (const dir of children(join(scope, "components"))) {
			const entry = join(dir, config.view);
			if (!files.has(entry)) issue(entry, "У общего компонента нужен публичный вход.");
		}
	for (const { role, owner } of files.values()) {
		if (role !== "view") continue;
		for (const dir of children(join(owner, "components"))) {
			const entry = join(dir, config.view);
			if (!files.has(entry)) issue(entry, "У общего компонента нужен публичный вход.");
		}
	}
	const consumed = new Set();
	for (const item of files.values())
		for (const { to, line, path } of item.refs) {
			if (to?.kind === "components" && item.entity !== to.entity && path !== to.entity)
				issue(item.file, `Импортируйте общий компонент по папке ${to.entity}.`, line);
			if (
				to?.parent &&
				item.owner !== to.parent &&
				item.owners.includes(to.parent) &&
				!item.owners.includes(to.owner)
			)
				consumed.add(to.owner);
		}
	if (incomplete) return;
	for (const { role, parent, owner, file } of files.values()) {
		if (
			role === "view" &&
			parent &&
			within(owner, join(parent, "components")) &&
			!consumed.has(owner)
		)
			issue(
				file,
				"Нет потребителей ниже владельца. Перенесите компонент к его точке входа или удалите неиспользуемый код.",
			);
	}
}
