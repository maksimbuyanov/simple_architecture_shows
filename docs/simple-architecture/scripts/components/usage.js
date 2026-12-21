import { visit } from "../engine/parse.js";

// Простая проверка ссылок в коде View. Не пытаемся смоделировать рендер React.
export function usesComponent(item, ref) {
	if (ref.typeOnly || !ref.alias || !ref.staticImport) return false;
	const names = new Set(ref.names.filter((n) => !n.typeOnly).map((n) => n.local));
	if (!names.size) return false;
	let used = false;
	for (const node of item.body) {
		if (node.type === "ImportDeclaration" || node.type.startsWith("TS")) continue;
		visit(node, (n, parent) => {
			if (!names.has(n.name)) return;
			if (
				n.type === "JSXIdentifier" &&
				["JSXOpeningElement", "JSXMemberExpression"].includes(parent?.type)
			)
				used = true;
			if (n.type !== "Identifier" || !parent || parent.type.startsWith("TS")) return;
			if (
				parent.type === "ExportSpecifier" ||
				parent.id === n ||
				parent.key === n ||
				parent.property === n
			)
				return;
			used = true;
		});
	}
	return used;
}
