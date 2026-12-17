import path from "node:path";

import {
	DEFAULT_START_PATH,
	getSourceFiles,
	relativePath,
	runCheck,
} from "../../lib/common.js";

const PRESENTER_FILE = /^(?:usePresenter|presenter)\.tsx?$/;
const VALID_PRESENTER_PATH = /(?:^|\/)logic\/(?:usePresenter|presenter)\.ts$/;

export function checkLogicStructure(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		const relative = relativePath(root, file);
		if (
			PRESENTER_FILE.test(path.basename(file)) &&
			!VALID_PRESENTER_PATH.test(relative)
		) {
			diagnostics.push({
				file: relative,
				message:
					"Презентер должен находиться в logic/presenter.ts или logic/usePresenter.ts.",
			});
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "logic-structure", checkLogicStructure);
