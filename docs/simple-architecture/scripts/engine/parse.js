import { parse } from "#parser";

export function visit(node, callback, parent) {
	if (!node?.type) return;
	callback(node, parent);
	for (const child of Object.values(node)) {
		if (Array.isArray(child)) {
			for (const value of child) visit(value, callback, node);
		} else if (child?.type) visit(child, callback, node);
	}
}

function sourceOf(node) {
	switch (node.type) {
		case "ImportDeclaration":
		case "ExportNamedDeclaration":
		case "ExportAllDeclaration":
		case "ImportExpression":
			return node.source;
		case "TSExternalModuleReference":
			return node.expression;
		case "TSImportType":
			return node.argument;
		case "CallExpression":
			if (node.callee.name === "require") return node.arguments[0];
	}
}

export function parseFile(file, source) {
	const plugins = ["decorators", "decoratorAutoAccessors"];
	if (/\.[cm]?tsx?$/.test(file)) plugins.push("typescript");
	if (/\.(js|jsx|tsx)$/.test(file)) plugins.push("jsx");
	const ast = parse(source, { sourceType: "unambiguous", plugins });
	const refs = [];
	visit(ast.program, (node, parent) => {
		const value = sourceOf(node);
		const spec =
			value?.type === "StringLiteral"
				? value.value
				: value?.type === "TemplateLiteral" && !value.expressions.length
					? value.quasis[0].value.cooked
					: null;
		if (spec == null) return;
		refs.push({
			spec,
			line: node.loc.start.line,
			end: node.loc.end.line,
			staticImport: node.type === "ImportDeclaration",
			typeOnly:
				node.importKind === "type" ||
				node.exportKind === "type" ||
				node.type === "TSImportType" ||
				parent?.importKind === "type" ||
				Boolean(
					node.specifiers?.length &&
						node.specifiers.every((s) => s.importKind === "type" || s.exportKind === "type"),
				),
		});
	});
	return { body: ast.program.body, refs };
}
