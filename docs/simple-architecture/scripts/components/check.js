import { join, within } from "../engine/tree.js";

import { checkTypes } from "./types.js";
import { usesComponent } from "./usage.js";
import { checkView } from "./view.js";

export const match = (item) => item.ui;

function accessible(item, to, path) {
	if (item.owner === to.owner) return true;
	if (
		item.kind === "features" &&
		!to.parent &&
		path === to.owner &&
		!item.owners.includes(to.owner)
	)
		return true;
	if (
		to.parent &&
		within(item.owner, join(to.parent, "components")) &&
		within(to.owner, join(to.parent, "components")) &&
		!item.owners.includes(to.owner)
	)
		return false;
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
		issue(file, `Поместите component в собственную папку с ${config.view}.`);
	if (role === "view") checkView(item, config, issue);
	if (role === "types") checkTypes(item, issue);
	if (name === config.view && item.privateLogic && item.role === "presenter")
		issue(file, "Вынесите представление из приватной logic/ к родительскому component.");
	for (const { to, path, line, alias } of item.refs) {
		if (!to) continue;
		if (role === "view" && to.role === "tasks")
			issue(file, `Перенесите вызов task в logic/${config.presenter}.`, line);
		if (!to.owner || item.entity !== to.entity) continue;
		if (!accessible(item, to, path))
			issue(
				file,
				`Файл ${to.file} принадлежит другому component. Подключите component по папке или вынесите общую часть к родителю.`,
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
			if (!files.has(entry)) issue(entry, "У общего component нужен публичный вход.");
		}
	for (const { role, owner } of files.values()) {
		if (role !== "view") continue;
		for (const dir of children(join(owner, "components"))) {
			const entry = join(dir, config.view);
			if (!files.has(entry)) issue(entry, "У общего component нужен публичный вход.");
		}
	}
	const consumed = new Set();
	for (const item of files.values())
		for (const ref of item.refs) {
			const { to, line, path } = ref;
			if (to?.kind === "components" && item.entity !== to.entity && path !== to.entity)
				issue(item.file, `Импортируйте общий component по папке ${to.entity}.`, line);
			if (
				item.role === "view" &&
				to?.role === "view" &&
				path === to.owner &&
				accessible(item, to, path) &&
				to.parent &&
				item.owner !== to.parent &&
				item.owners.includes(to.parent) &&
				!item.owners.includes(to.owner) &&
				usesComponent(item, ref)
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
				"Дочерние components не используют этот блок. Если он нужен только родителю, положите его рядом с index родителя.",
			);
	}
}
