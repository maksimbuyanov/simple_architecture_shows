import { checkEffects } from "../engine/effects.js";
import { declaredFunctions, exportsOf } from "../engine/names.js";
import { join } from "../engine/tree.js";

import { checkHandlers } from "./handlers.js";

export const match = (item) => item.kind === "logic" || item.privateLogic;
export function check(item, { config }, issue) {
	if (item.role === "presenter" || item.role === "logic") checkEffects(item, issue);
	if (item.role === "presenter" && item.name === config.presenter) {
		const names = exportsOf(item.body);
		if (
			!item.failure &&
			!declaredFunctions(item.body).some(
				([name]) => names.has(name) && ["presenter", "usePresenter"].includes(name),
			)
		)
			issue(item.file, "Экспортируйте presenter или usePresenter.");
		checkHandlers(item, issue);
	}

	for (const { to, line } of item.refs) {
		if (to?.role === "view")
			issue(item.file, "Presenter готовит данные и не импортирует View.", line);
	}
}
export function finish({ files, config }, issue) {
	for (const item of files.values()) {
		if (
			item.owner &&
			item.name !== config.presenter &&
			/^(usePresenter|presenter)\.[jt]sx?$/.test(item.name)
		)
			issue(
				item.file,
				`Переименуйте файл в ${config.presenter}. Имя хука может остаться usePresenter.`,
			);
		if (
			item.owner &&
			item.name === config.presenter &&
			item.file !== join(item.owner, "logic", config.presenter)
		)
			issue(item.file, "Поместите presenter в logic/ своего component.");
		for (const { to, line, relative } of item.refs) {
			if (!to?.privateLogic) continue;
			if (item.owner !== to.owner || !(item.privateLogic || (item.role === "view" && relative)))
				issue(
					item.file,
					"Только index этого component может импортировать его logic/. Вынесите общую функцию в utils/ рядом с index.",
					line,
				);
		}
	}
}
