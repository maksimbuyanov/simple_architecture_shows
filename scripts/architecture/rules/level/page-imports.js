import { relativePath } from "../../lib/common.js";
import { getImportPathIssue } from "../import-paths/import-paths.js";
import {
	DEFAULT_CONFIG,
	getPageName,
} from "../page-isolation/page-isolation.js";

export const sharedRoots = [...DEFAULT_CONFIG.sharedLayers, "src/features"];

// Список страницы полностью заменяет общий. Для расширения используй [...sharedRoots, "src/..."].
export const pageRoots = new Map();

export function checkPageRoots({ root }, { file, localImports }) {
	const page = getPageName(root, file);
	const allowed = pageRoots.get(page) ?? sharedRoots;
	const errors = [];
	for (const { target, line, specifier } of localImports) {
		if (getPageName(root, target)) continue;
		const dir = relativePath(root, target);
		if (/^(src\/)?backend(\/|$)/.test(dir)) {
			errors.push({
				file: relativePath(root, file),
				line,
				message: `Прямой импорт "${specifier}" из backend запрещён. Типы импортируйте из ~/libs/backend-client/types, значения — из ~/libs/backend-client.`,
			});
			continue;
		}
		if (
			allowed.some((prefix) =>
				prefix === "src/features"
					? /^src\/features\/[^/]+$/.test(dir)
					: dir === prefix || dir.startsWith(`${prefix}/`),
			)
		)
			continue;
		errors.push({
			file: relativePath(root, file),
			line,
			message: `Странице «${page}» запрещён импорт "${specifier}". Проверьте список разрешённых каталогов.`,
		});
	}
	return errors;
}

export function checkPagePaths({ root }, { file, localImports }) {
	const errors = [];
	for (const { line, specifier } of localImports) {
		const issue = getImportPathIssue(root, file, specifier);
		if (issue) errors.push({ file: relativePath(root, file), line, ...issue });
	}
	return errors;
}
