import { visit } from "../engine/parse.js";

export function checkHandlers(item, config, issue) {
	for (const statement of item.body) {
		const node = statement.declaration ?? statement;
		const declarations = node.declarations ?? [node];
		for (const decl of declarations) {
			if (!config.presenterNames.includes(decl.id?.name)) continue;
			const fn = decl.init ?? decl;
			if (!fn.body) continue;
			const functions = new Set();
			const objects = [];
			if (fn.body.type === "ObjectExpression") objects.push(fn.body);
			visit(fn.body, (n, parent) => {
				if (
					n.type === "FunctionDeclaration" ||
					(n.type === "VariableDeclarator" &&
						/^(ArrowFunctionExpression|FunctionExpression)$/.test(n.init?.type))
				)
					functions.add(n.id?.name);
				if (
					n.type === "ReturnStatement" &&
					n.argument?.type === "ObjectExpression" &&
					parent === fn.body
				)
					objects.push(n.argument);
			});
			for (const obj of objects)
				for (const prop of obj.properties) {
					const name = prop.key?.name;
					if (!name || config.handlerName.test(name)) continue;
					if (
						prop.type === "ObjectMethod" ||
						["FunctionExpression", "ArrowFunctionExpression"].includes(prop.value?.type) ||
						functions.has(prop.value?.name)
					)
						issue(
							item.file,
							`Назовите обработчик ${name} по шаблону ${config.handlerPattern}.`,
							prop.loc.start.line,
						);
				}
		}
	}
}
