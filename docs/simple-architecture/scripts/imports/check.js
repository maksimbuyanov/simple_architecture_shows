import { matches, within } from "../engine/tree.js";

export function check(item, { config }, issue) {
	let previous;
	for (const ref of item.refs) {
		const { spec, to, path, line, alias, staticImport } = ref;
		if (!spec) {
			issue(
				item.file,
				"Зависимость вычисляется во время выполнения. Используйте явный путь для проверки границ.",
				line,
			);
			continue;
		}
		if (!to) {
			if (item.kind !== "libs" && !matches(spec, config.globalImports))
				issue(
					item.file,
					`Подключите «${spec}» через libs/. Если пакет нужен напрямую, добавьте его в настройки проекта.`,
					line,
				);
		} else if (ref.outside) {
			if (
				item.kind === "libs" &&
				ref.relative &&
				matches(path, config.librarySources[item.entity] ?? [])
			)
				continue;
			issue(
				item.file,
				"Импорт выходит за границу исходников. Предоставьте контракт через libs/.",
				line,
			);
		} else {
			if (/\.[cm]?[jt]sx?$/.test(path) || /(^|\/)index$/.test(path))
				issue(item.file, "Уберите расширение исходника или явный index из пути.", line);
			if (!ref.target)
				issue(item.file, `Не найден исходник «${spec}». Проверьте путь и публичный вход.`, line);
			if (item.kind !== "main") {
				const local = localImport(item, to);
				if (!local && !alias)
					issue(item.file, `Для зависимости другого уровня используйте ${config.alias}/.`, line);
				if (local && alias && (item.entity || item.kind === "app" || item.scope))
					issue(item.file, "Внутри одного уровня укажите относительный путь.", line);
			}
		}
		if (!staticImport) continue;
		const group = !to ? 0 : alias ? 1 : 2;
		if (
			previous &&
			(previous.group > group || line - previous.end !== (group === previous.group ? 1 : 2))
		)
			issue(
				item.file,
				"Сгруппируйте импорты: пакеты, алиас, относительные. Между группами одна пустая строка.",
				line,
			);
		previous = { group, end: ref.end };
	}
}

function localImport(item, to) {
	if (item.entity && item.entity === to.entity) {
		if (!item.owner || !to.owner) return true;
		return item.owner === to.owner || item.owner === to.parent;
	}
	if (
		item.scope &&
		item.scope === to.scope &&
		!item.entity &&
		!to.entity &&
		item.kind !== "routes" &&
		item.kind !== "features"
	)
		return true;
	if (item.scope && item.dir === item.scope && within(to.file, item.scope)) return true;
	return !item.entity && !to.entity && item.scope === to.scope && item.kind === to.kind;
}
