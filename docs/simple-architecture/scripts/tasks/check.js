import { visit } from "../engine/parse.js";
import { matches, within } from "../engine/tree.js";

export const match = (item) => item.role === "tasks";
export function check(item, { config }, issue) {
	if (/\.[jt]sx$/.test(item.name)) issue(item.file, "Используйте файл без JSX для задачи.");
	for (const { to, line, spec, typeOnly } of item.refs) {
		if (typeOnly && to && /^(types|constants)\./.test(to.name)) continue;
		if (
			(!to && matches(spec, config.uiImports)) ||
			["view", "presenter", "logic", "app", "main", "features", "pages", "components"].includes(
				to?.role,
			)
		)
			issue(
				item.file,
				"Задача не зависит от UI. Передайте входные данные и верните результат.",
				line,
			);
	}
	for (const node of item.body)
		visit(node, (n) => {
			if (n.type === "ThrowStatement")
				issue(item.file, "Верните ошибку как результат задачи.", n.loc.start.line);
		});
}
export function finish({ files, config }, issue) {
	for (const item of files.values())
		for (const { to, line, path } of item.refs) {
			if (to?.role !== "tasks") continue;
			const parts = to.file.split("/");
			const boundary = parts.lastIndexOf("tasks") + 1;
			const root = parts.slice(0, boundary).join("/");
			const dir = parts.slice(0, boundary + 1).join("/");
			if (to.dir !== root && !within(item.file, dir) && path !== dir)
				issue(
					item.file,
					`Помощники задачи приватны. Используйте ${dir} через ${config.entry}.`,
					line,
				);
		}
}
