import { checkEffects } from "../engine/effects.js";
import { declaredFunctions, hook, identifier } from "../engine/names.js";
import { visit } from "../engine/parse.js";
export const match = (item) => item.role === "storages";
export function check(item, _ctx, issue) {
	checkEffects(item, issue);
	for (const { to, line, typeOnly } of item.refs) {
		if (to && !typeOnly && !["libs", "utils", "storages", "features"].includes(to.role))
			issue(item.file, "Storage не вызывает tasks и не зависит от UI.", line);
	}
	for (const [name, fn] of declaredFunctions(item.body))
		if (!hook(name))
			issue(
				item.file,
				"В storage оставьте только данные, getters и hooks подписки.",
				fn.loc.start.line,
			);
	for (const node of item.body)
		visit(node, (n) => {
			if (
				![
					"ClassMethod",
					"ObjectMethod",
					"ClassProperty",
					"ObjectProperty",
					"ClassPrivateMethod",
					"ClassPrivateProperty",
				].includes(n.type)
			)
				return;
			if (n.kind === "get" || n.kind === "constructor") return;
			const name = identifier(n.key);
			if (
				(n.type.endsWith("Method") ||
					["ArrowFunctionExpression", "FunctionExpression"].includes(n.value?.type)) &&
				(n.kind === "set" || !hook(name))
			)
				issue(item.file, `Перенесите метод ${name ?? ""} в tasks/ или utils/.`, n.loc.start.line);
		});
}
