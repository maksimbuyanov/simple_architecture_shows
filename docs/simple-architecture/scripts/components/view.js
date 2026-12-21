import { declaredFunctions, hasView } from "../engine/names.js";
import { visit } from "../engine/parse.js";

const actions = new Set([
	"ForStatement",
	"ForInStatement",
	"ForOfStatement",
	"DoWhileStatement",
	"WhileStatement",
	"UpdateExpression",
	"TryStatement",
	"AssignmentExpression",
	"ThrowStatement",
	"NewExpression",
]);
const comparisons = new Set(["==", "===", "!=", "!==", ">", ">=", "<", "<=", "in", "instanceof"]);
const isMap = (node) =>
	["CallExpression", "OptionalCallExpression"].includes(node?.type) &&
	node.callee.property?.name === "map";

export function checkView(item, config, issue) {
	const functions = declaredFunctions(item.body);
	if (!item.failure && !hasView(item, functions))
		issue(item.file, "Экспортируйте функцию View через публичный вход component.");
	const views = functions.filter(([name]) => !name || /^[A-Z]/.test(name));
	if (views.length > 1)
		issue(item.file, "Разделите components по папкам.", views[1][1].loc.start.line);
	const definitions = new Set(views.map(([, fn]) => fn));
	const presenters = new Set();
	for (const { to, names } of item.refs)
		if (to?.role === "presenter" && to.owner === item.owner)
			for (const { name, local, typeOnly } of names)
				if (!typeOnly && ["presenter", "usePresenter", "default"].includes(name))
					presenters.add(local);

	let first;
	for (const node of item.body)
		visit(node, (n, parent) => {
			if (first) return;
			if (actions.has(n.type)) first = n;
			if (
				["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"].includes(n.type) &&
				!definitions.has(n) &&
				!isMap(parent)
			)
				first = n;
			if (n.type === "BinaryExpression" && !comparisons.has(n.operator)) first = n;
			if (
				["CallExpression", "OptionalCallExpression"].includes(n.type) &&
				!presenters.has(n.callee.name) &&
				!isMap(n)
			)
				first = n;
		});
	if (first)
		issue(
			item.file,
			`Перенесите вычисления и действия из представления в logic/${config.presenter}.`,
			first.loc.start.line,
		);
}
