import path from "node:path";

import {
	DEFAULT_START_PATH,
	relativePath,
	runCheck,
	walkDirectories,
} from "../../lib/common.js";

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEST_DIR = "__test__";

export function checkFolderNames(root, startPath = DEFAULT_START_PATH) {
	return walkDirectories(path.resolve(root, startPath))
		.filter((directory) => path.basename(directory) !== TEST_DIR)
		.filter((directory) => !KEBAB_CASE.test(path.basename(directory)))
		.map((directory) => ({
			file: relativePath(root, directory),
			message: "Название папки должно быть в kebab-case.",
		}));
}

runCheck(import.meta.url, "folder-names", checkFolderNames);
