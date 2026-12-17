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

export function checkComponentStructure(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];
	const files = getSourceFiles(root, startPath).filter(
		(file) => path.extname(file) === ".tsx" && !isCoreFile(root, file),
	);

	for (const file of files) {
		const relative = relativePath(root, file);
		if (relative === "src/main.tsx") {
			continue;
		}
		if (/(?:^|\/)__test__(?:\/|$)/.test(relative)) {
			continue;
		}

		if (path.basename(file) !== "index.tsx") {
			diagnostics.push({
				file: relative,
				message:
					"UI-компонент должен находиться в index.tsx внутри отдельной папки.",
			});
			continue;
		}

		const sourceFile = parseSourceFile(file);
		const components = getComponentDeclarations(sourceFile);
		for (const component of components.slice(1)) {
			diagnostics.push({
				file: relative,
				line: getLine(sourceFile, component.node),
				message: `В папке объявлено больше одного UI-компонента; вынесите ${component.name} в отдельную папку.`,
			});
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "component-structure", checkComponentStructure);
