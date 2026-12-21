import { visit } from "../engine/parse.js";

function declaredFunctions(body) {
	const list = [];
	for (const statement of body) {
		const node = statement.declaration ?? statement;
		if (node.type === "FunctionDeclaration" && node.id) list.push([node.id.name, node]);
		if (node.type === "VariableDeclaration") {
			for (const { id, init } of node.declarations)
				if (id.name && ["FunctionExpression", "ArrowFunctionExpression"].includes(init?.type))
					list.push([id.name, init]);
		}
	}
	return list;
}

export function checkView(item, config, issue) {
	if (!config.inspectViews) return;
	const functions = declaredFunctions(item.body);
	const views = functions.filter(([name]) => /^[A-Z]/.test(name));
	if (views.length > 1)
		issue(item.file, "Разделите компоненты по папкам.", views[1][1].loc.start.line);
	if (!views.length) return;
	const helper = functions.find(([name]) => !/^[A-Z]/.test(name));
	if (helper)
		issue(
			item.file,
			`Перенесите помощник ${helper[0]} в utils/ или презентер.`,
			helper[1].loc.start.line,
		);
	for (const [, fn] of views) {
		let first;
		visit(fn.body, (n, parent) => {
			if (first) return;
			if (
				[
					"ForStatement",
					"ForOfStatement",
					"TryStatement",
					"WhileStatement",
					"AssignmentExpression",
					"ThrowStatement",
					"NewExpression",
				].includes(n.type)
			)
				first = n;
			if (n.type !== "CallExpression") return;
			if (config.presenterNames.includes(n.callee.name) || n.callee.property?.name === "map")
				return;
			if (parent?.type === "ArrowFunctionExpression" && parent.body === n) return;
			first = n;
		});
		if (first)
			issue(
				item.file,
				`Перенесите вычисления и действия из представления в logic/${config.presenter}.`,
				first.loc.start.line,
			);
	}
}
