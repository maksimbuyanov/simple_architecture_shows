import { checkEffects } from "../engine/effects.js";
import { checkFunctionName } from "../engine/names.js";
import { visit } from "../engine/parse.js";
import { matches, within } from "../engine/tree.js";

export const match = (item) => item.role === "tasks";
export function check(item, { config }, issue) {
	checkEffects(item, issue);
	checkFunctionName(item, config, issue);
	if (/\.[jt]sx$/.test(item.name)) issue(item.file, "Используйте файл без JSX для task.");
	for (const { to, line, spec, typeOnly } of item.refs) {
		if (typeOnly && to && /^(types|constants)\./.test(to.name)) continue;
		if (
			(!to && spec && matches(spec, config.uiImports)) ||
			["view", "presenter", "logic", "app", "main", "routes", "components"].includes(to?.role)
		)
			issue(
				item.file,
				"Task не зависит от UI. Передайте входные данные и верните результат.",
				line,
			);
	}
	for (const node of item.body)
		visit(node, (n) => {
			if (n.type === "ThrowStatement")
				issue(item.file, "Верните ошибку как результат task.", n.loc.start.line);
		});
}
export function finish({ files, config }, issue) {
	for (const item of files.values())
		for (const { to, line, path } of item.refs) {
			if (to?.role !== "tasks") continue;
			const dir = to.functionDir;
			if (dir && !within(item.file, dir) && path !== dir)
				issue(
					item.file,
					`Внутренние функции task приватны. Используйте ${dir} через ${config.entry}.`,
					line,
				);
		}
}
