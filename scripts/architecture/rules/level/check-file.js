import {
	getModuleReferences,
	parseSourceFile,
	relativePath,
} from "../../lib/common.js";
import { collectImports } from "./consumers.js";
import { fileRules } from "./registry.js";

export function checkFile(ctx, node, file) {
	const { root, errors } = ctx;
	let ast;
	try {
		ast = parseSourceFile(file);
	} catch (error) {
		errors.push({
			rule: "parse",
			file: relativePath(root, file),
			line: error.loc?.line ?? 1,
			message: error.message,
		});
		for (let owner = node; owner; owner = owner.parent) owner.incomplete = true;
		return;
	}
	const references = getModuleReferences(ast);
	const imports = collectImports(ctx, node, file, references);
	const input = { file, ast, references, node, ...imports };
	for (const [rule, check] of Object.entries(fileRules)) {
		for (const item of check(ctx, input))
			errors.push({ line: 1, ...item, rule });
	}
}
