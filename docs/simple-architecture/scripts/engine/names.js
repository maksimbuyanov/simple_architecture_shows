export const hook = (name) => /^use[A-Z0-9]/.test(name);
export const identifier = (node) => node?.name ?? node?.value;

export function importNames(node) {
	return (
		node.specifiers?.map((s) => ({
			name: identifier(s.imported ?? s.local) ?? "*",
			local: identifier(s.exported ?? s.local),
			typeOnly:
				node.importKind === "type" ||
				node.exportKind === "type" ||
				s.importKind === "type" ||
				s.exportKind === "type",
			...(s.type === "ImportDefaultSpecifier" ? { name: "default" } : {}),
			...(s.type === "ImportNamespaceSpecifier" ? { name: "*" } : {}),
		})) ?? []
	);
}

export function declaredFunctions(body) {
	const list = [];
	for (const statement of body) {
		const node = statement.declaration ?? statement;
		if (node.type === "FunctionDeclaration") list.push([node.id?.name, node]);
		if (node.type === "VariableDeclaration") {
			for (const { id, init } of node.declarations)
				if (id.name && ["FunctionExpression", "ArrowFunctionExpression"].includes(init?.type))
					list.push([id.name, init]);
		}
		if (
			statement.type === "ExportDefaultDeclaration" &&
			["ArrowFunctionExpression", "FunctionExpression"].includes(node.type)
		)
			list.push([node.id?.name, node]);
	}
	return list;
}

export function exportsOf(body) {
	const names = new Set();
	for (const statement of body) {
		if (!statement.type.startsWith("Export") || statement.exportKind === "type") continue;
		const node = statement.declaration;
		if (node?.id && !node.type.startsWith("TS")) names.add(node.id.name);
		if (statement.type === "ExportDefaultDeclaration" && node?.type === "Identifier")
			names.add(node.name);
		for (const d of node?.declarations ?? []) names.add(d.id.name);
		for (const s of statement.specifiers ?? [])
			if (s.exportKind !== "type") names.add(identifier(s.exported));
	}
	return names;
}

// У составной функции имя задаёт папка, а вспомогательные файлы не являются публичными.
export function checkFunctionName(item, config, issue) {
	if (item.functionDir && item.name !== config.entry) return;
	const exports = exportsOf(item.body);
	const functions = declaredFunctions(item.body).filter(([name]) => exports.has(name));
	const stem = item.functionDir?.split("/").at(-1) ?? item.name.replace(/\.[^.]+$/, "");
	const expected = stem.replace(/[-_]([a-z0-9])/g, (_, letter) => letter.toUpperCase());
	const matching = functions.find(([name]) => name === expected);
	if (item.role === "utils" && functions.length > 1) {
		if (matching)
			issue(
				item.file,
				`Имя «${stem}» описывает только одну из функций. Назовите файл по общей теме или разделите функции.`,
				matching[1].loc.start.line,
			);
		return;
	}
	if (!item.failure && item.role === "tasks" && functions.length !== 1)
		issue(item.file, "Оставьте одно публичное действие в task.");
	if (functions.length && !matching)
		issue(item.file, `Согласуйте имя экспортируемой функции с именем файла или папки «${stem}».`);
}

export function hasView(item, functions) {
	const names = exportsOf(item.body);
	return functions.some(([name]) => !name || names.has(name));
}
