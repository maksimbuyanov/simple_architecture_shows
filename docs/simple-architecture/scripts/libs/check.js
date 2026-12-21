import { join, matches, within } from "../engine/tree.js";

import { checkDependencies } from "./dependencies.js";

function isUiEntry(path) {
	return /^libs\/ui-kit\/(?!core$|adapters$|utils$)[^/]+$/.test(path);
}

export const match = (item) => item.kind === "libs";
export function finish(ctx, issue) {
	const { children, config, files } = ctx;
	checkDependencies(ctx, issue);
	if (children("").includes("ui-kit")) issue("ui-kit", "Переместите UI Kit в libs/ui-kit/.");
	for (const dir of children("libs")) {
		const entry = join(dir, config.entry);
		if (!files.has(entry)) issue(entry, "Добавьте публичный вход библиотеки.");
	}
	for (const item of files.values()) {
		for (const ref of item.refs) {
			if (ref.to?.kind !== "libs" || ref.to.entity === item.entity) continue;
			if (
				ref.path !== ref.to.entity &&
				!isUiEntry(ref.path) &&
				!config.libraryExports.includes(ref.path)
			)
				issue(item.file, `Подключите библиотеку через ${ref.to.entity}.`, ref.line);
		}
	}
}
export function check(item, { config, dirs }, issue) {
	const core = item.parts[2] === "core";
	for (const { to, line, spec, path, relative, outside } of item.refs) {
		if (outside) continue;
		if (!to) {
			if (core && spec && matches(spec, config.uiImports))
				issue(item.file, "Перенесите UI-зависимость из core в adapters/.", line);
			continue;
		}
		if (to.kind !== "libs")
			issue(item.file, "Библиотека не зависит от продукта. Передайте данные аргументом.", line);
		else if (core && within(path, join(item.entity, "adapters")))
			issue(item.file, "Ядро не зависит от adapters/.", line);
		else if (
			to.entity === item.entity &&
			(!relative ||
				to.file === join(item.entity, config.entry) ||
				(!isUiEntry(path) && dirs.has(path) && !to.file.endsWith(`/${config.entry}`)))
		)
			issue(item.file, "Внутри библиотеки укажите относительный путь к конкретному файлу.", line);
	}
}
