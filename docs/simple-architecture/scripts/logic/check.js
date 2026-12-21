import { join } from "../engine/tree.js";

import { checkHandlers } from "./handlers.js";

export const match = (item) => item.kind === "logic" || item.privateLogic;
export function check(item, { config }, issue) {
	if (item.name === config.presenter) checkHandlers(item, config, issue);

	for (const { to, line } of item.refs) {
		if (to?.role === "view")
			issue(item.file, "Презентер готовит данные и не импортирует представление.", line);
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
			issue(item.file, "Поместите презентер в logic/ своего компонента.");
		for (const { to, line, relative } of item.refs) {
			if (!to?.privateLogic) continue;
			if (item.owner !== to.owner || !(item.privateLogic || (item.role === "view" && relative)))
				issue(
					item.file,
					"К приватной logic/ обращается только её уровень. Вынесите общее рядом с View.",
					line,
				);
		}
	}
}
