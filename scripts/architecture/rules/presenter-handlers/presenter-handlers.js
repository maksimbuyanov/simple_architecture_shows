import {
	DEFAULT_START_PATH,
	getLine,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
	walkAst,
} from "../../lib/common.js";

const PRESENTER_FILE = /(?:^|\/)(?:usePresenter|presenter)\.ts$/;
const HANDLER_NAME = /^(?:on|handle)[A-Z]/;

function getPropertyName(property) {
	if (property.key.type === "Identifier") {
		return property.key.name;
	}
	if (property.key.type === "StringLiteral") {
		return property.key.value;
	}
	return null;
}

function isFunctionNode(node) {
	return ["ArrowFunctionExpression", "FunctionExpression"].includes(node?.type);
}

export function checkPresenterHandlers(
	root,
	startPath = DEFAULT_START_PATH,
	input,
) {
	const diagnostics = [];
	const presenterFiles = (
		input ? [input.file] : getSourceFiles(root, startPath)
	).filter((file) => PRESENTER_FILE.test(relativePath(root, file)));

	for (const file of presenterFiles) {
		const sourceFile = input?.ast ?? parseSourceFile(file);
		const localFunctions = new Set();

		walkAst(sourceFile, (node) => {
			if (node.type === "FunctionDeclaration" && node.id) {
				localFunctions.add(node.id.name);
			}
			if (
				node.type === "VariableDeclarator" &&
				node.id.type === "Identifier" &&
				isFunctionNode(node.init)
			) {
				localFunctions.add(node.id.name);
			}
		});

		walkAst(sourceFile, (node) => {
			if (
				node.type !== "ReturnStatement" ||
				node.argument?.type !== "ObjectExpression"
			) {
				return;
			}

			for (const property of node.argument.properties) {
				if (!["ObjectProperty", "ObjectMethod"].includes(property.type)) {
					continue;
				}

				const name = getPropertyName(property);
				const isHandler =
					property.type === "ObjectMethod" ||
					isFunctionNode(property.value) ||
					(property.value?.type === "Identifier" &&
						localFunctions.has(property.value.name));

				if (name && isHandler && !HANDLER_NAME.test(name)) {
					diagnostics.push({
						file: relativePath(root, file),
						line: getLine(sourceFile, property),
						message: `Обработчик ${name}, возвращаемый во View, должен называться onSomeAction или handleSomeAction.`,
					});
				}
			}
		});
	}

	return diagnostics;
}

runCheck(import.meta.url, "presenter-handlers", checkPresenterHandlers);
