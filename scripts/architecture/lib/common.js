import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "@babel/parser";

export const DEFAULT_START_PATH = "src/modules";

export const SOURCE_EXTENSIONS = new Set([
	".ts",
	".tsx",
	".js",
	".jsx",
	".css",
]);

export function toPosix(value) {
	return value.split(path.sep).join("/");
}

export function relativePath(root, target) {
	return toPosix(path.relative(root, target));
}

export function walkDirectories(startRoot) {
	if (!existsSync(startRoot)) {
		return [];
	}

	const directories = [];
	for (const entry of readdirSync(startRoot, { withFileTypes: true })) {
		if (!entry.isDirectory()) {
			continue;
		}
		const directory = path.join(startRoot, entry.name);
		directories.push(directory, ...walkDirectories(directory));
	}
	return directories.sort();
}

export function walkFiles(startRoot) {
	if (!existsSync(startRoot)) {
		return [];
	}

	const files = [];
	for (const entry of readdirSync(startRoot, { withFileTypes: true })) {
		const target = path.join(startRoot, entry.name);
		if (entry.isDirectory()) {
			files.push(...walkFiles(target));
		} else if (entry.isFile()) {
			files.push(target);
		}
	}
	return files.sort();
}

export function getSourceFiles(root, startPath = DEFAULT_START_PATH) {
	return walkFiles(path.resolve(root, startPath)).filter((file) =>
		SOURCE_EXTENSIONS.has(path.extname(file)),
	);
}

export function isCoreFile(root, file) {
	const relative = relativePath(path.join(root, "src"), file);
	return relative === "core" || relative.startsWith("core/");
}

export function isMainModule(moduleUrl) {
	return Boolean(
		process.argv[1] &&
			path.resolve(process.argv[1]) === fileURLToPath(moduleUrl),
	);
}

export function printDiagnostics(_root, name, diagnostics) {
	for (const diagnostic of diagnostics) {
		const location = diagnostic.line
			? `${diagnostic.file}:${diagnostic.line}`
			: diagnostic.file;
		console.error(`[${name}] ${location} — ${diagnostic.message}`);
	}
}

export function parseCheckArguments(argv = process.argv.slice(2)) {
	let startPath = DEFAULT_START_PATH;

	for (let index = 0; index < argv.length; index += 1) {
		const argument = argv[index];
		if (argument === "--path") {
			const value = argv[index + 1];
			if (!value || value.startsWith("--")) {
				throw new Error("Для --path нужно указать папку.");
			}
			startPath = value;
			index += 1;
		} else if (argument.startsWith("--path=")) {
			startPath = argument.slice("--path=".length);
			if (!startPath) {
				throw new Error("Для --path нужно указать папку.");
			}
		} else {
			throw new Error(
				`Неизвестный аргумент: ${argument}. Используйте --path <папка>.`,
			);
		}
	}

	return { root: process.cwd(), startPath };
}

export function runCheck(moduleUrl, name, check) {
	if (!isMainModule(moduleUrl)) {
		return;
	}

	const { root, startPath } = parseCheckArguments();
	const diagnostics = check(root, startPath);
	printDiagnostics(root, name, diagnostics);
	if (diagnostics.length > 0) {
		process.exitCode = 1;
	}
}

export function parseSourceFile(file) {
	const text = readFileSync(file, "utf8");
	return parse(text, {
		sourceType: "module",
		plugins: ["typescript", ...(file.endsWith(".tsx") ? ["jsx"] : [])],
	});
}

export function getLine(_sourceFile, node) {
	return node.loc?.start.line ?? 1;
}

export function walkAst(node, visit) {
	if (!node || typeof node !== "object") {
		return;
	}
	if (node.type) {
		visit(node);
	}

	for (const [key, value] of Object.entries(node)) {
		if (["loc", "start", "end", "range", "tokens", "comments"].includes(key)) {
			continue;
		}
		if (Array.isArray(value)) {
			for (const child of value) {
				walkAst(child, visit);
			}
		} else {
			walkAst(value, visit);
		}
	}
}

export function getModuleReferences(sourceFile) {
	const references = [];

	walkAst(sourceFile, (node) => {
		if (
			[
				"ImportDeclaration",
				"ExportNamedDeclaration",
				"ExportAllDeclaration",
			].includes(node.type) &&
			node.source?.type === "StringLiteral"
		) {
			references.push({ specifier: node.source.value, node });
		} else if (
			node.type === "TSImportEqualsDeclaration" &&
			node.moduleReference?.type === "TSExternalModuleReference" &&
			node.moduleReference.expression?.type === "StringLiteral"
		) {
			references.push({
				specifier: node.moduleReference.expression.value,
				node,
			});
		} else if (
			node.type === "CallExpression" &&
			(node.callee.type === "Import" ||
				(node.callee.type === "Identifier" &&
					node.callee.name === "require")) &&
			node.arguments[0]?.type === "StringLiteral"
		) {
			references.push({ specifier: node.arguments[0].value, node });
		} else if (
			node.type === "ImportExpression" &&
			node.source?.type === "StringLiteral"
		) {
			references.push({ specifier: node.source.value, node });
		}
	});

	return references;
}

export function getComponentDeclarations(sourceFile) {
	const components = [];

	for (const statement of sourceFile.program.body) {
		const declaration = [
			"ExportNamedDeclaration",
			"ExportDefaultDeclaration",
		].includes(statement.type)
			? statement.declaration
			: statement;

		if (
			declaration?.type === "FunctionDeclaration" &&
			declaration.id &&
			isComponentName(declaration.id.name)
		) {
			components.push({ name: declaration.id.name, declaration });
		}

		if (declaration?.type === "VariableDeclaration") {
			for (const variable of declaration.declarations) {
				if (
					variable.id.type === "Identifier" &&
					isComponentName(variable.id.name) &&
					["ArrowFunctionExpression", "FunctionExpression"].includes(
						variable.init?.type,
					)
				) {
					components.push({
						name: variable.id.name,
						declaration: variable.init,
						node: variable,
					});
				}
			}
		}
	}

	return components.map((component) => ({
		...component,
		node: component.node ?? component.declaration,
	}));
}

function isComponentName(name) {
	return /^[A-Z][A-Za-z0-9]*$/.test(name);
}

export function hasPresenterCall(declaration) {
	let found = false;

	walkAst(declaration, (node) => {
		if (
			node.type === "CallExpression" &&
			node.callee.type === "Identifier" &&
			["usePresenter", "presenter"].includes(node.callee.name)
		) {
			found = true;
		}
	});
	return found;
}
