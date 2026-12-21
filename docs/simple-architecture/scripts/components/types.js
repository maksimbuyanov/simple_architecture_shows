function typeStatement(node) {
	const decl = node.declaration ?? node;
	if (["TSTypeAliasDeclaration", "TSInterfaceDeclaration"].includes(decl.type)) return true;
	if (node.type !== "ImportDeclaration" && node.type !== "ExportNamedDeclaration") return false;
	const key = node.type === "ImportDeclaration" ? "importKind" : "exportKind";
	return (
		node[key] === "type" ||
		(node.specifiers.length && node.specifiers.every((s) => s[key] === "type"))
	);
}

export function checkTypes(item, issue) {
	for (const node of item.body)
		if (!typeStatement(node))
			issue(item.file, "В types оставьте только типы и import type.", node.loc.start.line);
}
