import { hook } from "../engine/names.js";
import { join } from "../engine/tree.js";

export const match = (item) => item.kind === "features";
const entryOf = (item, config) => join(item.entity, config.entry);

export function check(item, { config }, issue) {
	if (!item.entity || item.file !== entryOf(item, config)) return;
	if (!item.failure && !item.body.length)
		issue(item.file, "Добавьте именованные реэкспорты публичного API feature.");
	for (const node of item.body) {
		if (
			node.type !== "ExportNamedDeclaration" ||
			!node.source ||
			!node.specifiers.length ||
			node.specifiers.some((s) => s.type !== "ExportSpecifier" || s.exported.name === "default")
		)
			issue(
				item.file,
				"Оставьте в index feature только именованные реэкспорты из собственных файлов.",
				node.loc.start.line,
			);
	}
	for (const { to, relative, path, line } of item.refs) {
		if (
			!relative ||
			to?.entity !== item.entity ||
			!(to.owner
				? to.role === "view" && !to.parent && path === to.owner
				: ["tasks", "storages", "utils"].includes(to.role))
		)
			issue(
				item.file,
				"Публикуйте свои tasks, storages, utils и корневые components по относительному пути.",
				line,
			);
	}
}

function canRead(item, source, name) {
	if (["view", "app"].includes(item.role)) return source.role === "view";
	if (["presenter", "logic"].includes(item.role))
		return ["tasks", "utils"].includes(source.role) || (source.role === "storages" && hook(name));
	if (item.role === "tasks")
		return ["tasks", "storages", "utils"].includes(source.role) && !hook(name);
	if (item.role === "storages") return ["utils", "storages"].includes(source.role) && !hook(name);
	return item.role === "utils" && source.role === "utils" && !hook(name);
}

function checkPublic(item, ref, issue) {
	const { target, line, names } = ref;
	if (!target || target.failure) return;
	if (!names.length) {
		issue(
			item.file,
			"Укажите именованные импорты feature, чтобы проверить доступ к каждому экспорту.",
			line,
		);
		return;
	}
	for (const request of names) {
		const source = target.refs.find((r) => r.names.some((n) => n.local === request.name));
		const published = source?.names.find((n) => n.local === request.name);
		if (
			!published ||
			!source.target ||
			(!request.typeOnly && (published.typeOnly || !canRead(item, source.target, published.name)))
		)
			issue(
				item.file,
				`Экспорт «${request.name}» feature недоступен для ${item.role}. Проверьте index и роль потребителя.`,
				line,
			);
	}
}

export function finish({ files, scopes, children, config }, issue) {
	for (const [scope, kind] of scopes) {
		if (kind === "flows") continue;
		for (const dir of children(join(scope, "features"))) {
			const entry = join(dir, config.entry);
			if (!files.has(entry))
				issue(entry, `Добавьте ${config.entry} с публичными реэкспортами feature.`);
			for (const component of children(join(dir, "components"))) {
				const view = join(component, config.view);
				if (!files.has(view)) issue(view, `Добавьте ${config.view} для component внутри feature.`);
			}
		}
	}
	for (const item of files.values()) {
		for (const ref of item.refs) {
			const { to, line, path, alias } = ref;
			if (to?.kind !== "features" || !to.entity) continue;
			if (to.entity === item.entity) {
				if (path === item.entity || to.file === entryOf(to, config))
					issue(
						item.file,
						"Внутри feature используйте прямой путь к файлу вместо своего index.",
						line,
					);
				else if (!item.owner && to.owner && (to.parent || path !== to.owner))
					issue(item.file, "Подключите соседний component feature по папке.", line);
				continue;
			}
			if (path !== to.entity || !alias)
				issue(item.file, `Обращайтесь к feature через ${config.alias}/${to.entity}.`, line);
			else checkPublic(item, ref, issue);
		}
	}
}
