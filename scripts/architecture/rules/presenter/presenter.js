import path from "node:path";

import {
	DEFAULT_START_PATH,
	getComponentDeclarations,
	getLine,
	getSourceFiles,
	isCoreFile,
	parseSourceFile,
	relativePath,
	runCheck,
} from "../../lib/common.js";

const PRESENTER_NAMES = new Set(["usePresenter", "presenter"]);
const LOGIC_STATEMENTS = new Set([
	"DoWhileStatement",
	"ExpressionStatement",
	"ForInStatement",
	"ForOfStatement",
	"ForStatement",
	"SwitchStatement",
	"ThrowStatement",
	"TryStatement",
	"WhileStatement",
]);

function isCallExpression(node) {
	return ["CallExpression", "OptionalCallExpression"].includes(node?.type);
}

function isPresenterCall(node) {
	return (
		isCallExpression(node) &&
		node.callee.type === "Identifier" &&
		PRESENTER_NAMES.has(node.callee.name)
	);
}

function isMapCall(node) {
	return (
		isCallExpression(node) &&
		["MemberExpression", "OptionalMemberExpression"].includes(
			node.callee.type,
		) &&
		((!node.callee.computed && node.callee.property.name === "map") ||
			(node.callee.computed && node.callee.property.value === "map"))
	);
}

function isSimpleValue(node) {
	if (!node) {
		return true;
	}

	if (
		[
			"BooleanLiteral",
			"Identifier",
			"JSXElement",
			"JSXFragment",
			"NullLiteral",
			"NumericLiteral",
			"StringLiteral",
		].includes(node.type)
	) {
		return true;
	}

	if (["MemberExpression", "OptionalMemberExpression"].includes(node.type)) {
		return (
			isSimpleValue(node.object) &&
			(!node.computed || isSimpleValue(node.property))
		);
	}

	if (node.type === "ArrayExpression") {
		return node.elements.every(isSimpleValue);
	}

	if (node.type === "ObjectExpression") {
		return node.properties.every(
			(property) =>
				(property.type === "ObjectProperty" && isSimpleValue(property.value)) ||
				(property.type === "SpreadElement" && isSimpleValue(property.argument)),
		);
	}

	if (node.type === "TemplateLiteral") {
		return node.expressions.every(isSimpleValue);
	}

	if (
		[
			"ParenthesizedExpression",
			"TSAsExpression",
			"TSNonNullExpression",
			"TypeCastExpression",
		].includes(node.type)
	) {
		return isSimpleValue(node.expression);
	}

	return false;
}

function getInlineHandlerCall(node) {
	if (
		node.type !== "JSXAttribute" ||
		node.name.type !== "JSXIdentifier" ||
		!/^on[A-Z]/.test(node.name.name)
	) {
		return null;
	}

	const handler = node.value?.expression;
	return handler?.type === "ArrowFunctionExpression" &&
		isCallExpression(handler.body)
		? handler.body
		: null;
}

function findComponentLogic(component) {
	let logicNode = null;
	const inlineHandlerCalls = new Set();

	function visit(node, isRoot = false) {
		if (logicNode || !node || typeof node !== "object") {
			return;
		}
		if (Array.isArray(node)) {
			for (const child of node) {
				visit(child);
			}
			return;
		}

		const inlineHandlerCall = getInlineHandlerCall(node);
		if (inlineHandlerCall) {
			inlineHandlerCalls.add(inlineHandlerCall);
		}

		if (!isRoot && node.type) {
			const hasLogicDeclaration =
				node.type === "VariableDeclaration" &&
				!node.declarations.every(
					(declaration) =>
						isSimpleValue(declaration.init) ||
						isPresenterCall(declaration.init),
				);
			const hasLogicCall =
				isCallExpression(node) &&
				!isPresenterCall(node) &&
				!isMapCall(node) &&
				!inlineHandlerCalls.has(node);

			const isPresenterStatement =
				node.type === "ExpressionStatement" && isPresenterCall(node.expression);

			if (
				node.type === "FunctionDeclaration" ||
				(LOGIC_STATEMENTS.has(node.type) && !isPresenterStatement) ||
				["AssignmentExpression", "NewExpression", "UpdateExpression"].includes(
					node.type,
				) ||
				hasLogicDeclaration ||
				hasLogicCall
			) {
				logicNode = node;
				return;
			}
		}

		for (const [key, child] of Object.entries(node)) {
			if (
				["loc", "start", "end", "range", "tokens", "comments"].includes(key)
			) {
				continue;
			}
			visit(child);
		}
	}

	visit(component.declaration, true);
	return logicNode;
}

function findTopLevelHelper(sourceFile, components) {
	const componentDeclarations = new Set(
		components.map((component) => component.declaration),
	);

	for (const statement of sourceFile.program.body) {
		const declaration = [
			"ExportNamedDeclaration",
			"ExportDefaultDeclaration",
		].includes(statement.type)
			? statement.declaration
			: statement;

		if (
			declaration?.type === "FunctionDeclaration" &&
			!componentDeclarations.has(declaration)
		) {
			return declaration;
		}
		if (declaration?.type === "VariableDeclaration") {
			const helper = declaration.declarations.find(
				(variable) =>
					["ArrowFunctionExpression", "FunctionExpression"].includes(
						variable.init?.type,
					) && !componentDeclarations.has(variable.init),
			);
			if (helper) {
				return helper;
			}
		}
	}

	return null;
}

export function checkPresenter(root, startPath = DEFAULT_START_PATH, input) {
	const diagnostics = [];
	const files = (input ? [input.file] : getSourceFiles(root, startPath)).filter(
		(file) => path.basename(file) === "index.tsx" && !isCoreFile(root, file),
	);

	for (const file of files) {
		const sourceFile = input?.ast ?? parseSourceFile(file);
		const components = getComponentDeclarations(sourceFile);
		const initialDiagnosticCount = diagnostics.length;

		for (const component of components) {
			const logicNode = findComponentLogic(component);
			if (logicNode) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, logicNode),
					message: `Логика компонента ${component.name} должна быть в usePresenter или presenter; условный рендеринг можно оставить в компоненте.`,
				});
			}
		}

		const helper = findTopLevelHelper(sourceFile, components);
		if (helper && diagnostics.length === initialDiagnosticCount) {
			diagnostics.push({
				file: relativePath(root, file),
				line: getLine(sourceFile, helper),
				message:
					"Вспомогательную логику из index.tsx нужно перенести в usePresenter или presenter.",
			});
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "presenter", checkPresenter);
