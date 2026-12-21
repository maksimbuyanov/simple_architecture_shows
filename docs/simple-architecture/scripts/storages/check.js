import { visit } from "../engine/parse.js";
export const match = (item) => item.role === "storages";
export function check(item, _ctx, issue) {
	for (const { to, line, typeOnly } of item.refs) {
		if (to && !typeOnly && !["libs", "utils", "storages"].includes(to.role))
			issue(item.file, "Хранилище не вызывает действия и не зависит от UI.", line);
	}
	for (const node of item.body)
		visit(node, (n) => {
			if (
				["ClassMethod", "ObjectMethod", "ClassProperty", "ObjectProperty"].includes(n.type) &&
				(n.type.endsWith("Method") ||
					["ArrowFunctionExpression", "FunctionExpression"].includes(n.value?.type)) &&
				/^(set|reset|add|remove|delete|clear|update)([A-Z]|$)/.test(n.key?.name)
			)
				issue(item.file, `Перенесите мутатор ${n.key.name} в tasks/.`, n.loc.start.line);
		});
}
