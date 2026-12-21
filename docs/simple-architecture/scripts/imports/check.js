import { matches } from "../engine/tree.js";

export function check(item, { config }, issue) {
	let previous;
	for (const ref of item.refs) {
		const { spec, to, path, line, alias, staticImport } = ref;
		if (ref.path && !to) continue;
		if (!to) {
			if (item.kind !== "libs" && !matches(spec, config.globalImports))
				issue(
					item.file,
					`Оберните «${spec}» в libs/ или явно разрешите пакет в globalImports.`,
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
			if (item.owner && to.entity !== item.entity && !alias)
				issue(item.file, `Для зависимости вне дерева используйте ${config.alias}/.`, line);
		}
		if (!config.importGroups || !staticImport) continue;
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
