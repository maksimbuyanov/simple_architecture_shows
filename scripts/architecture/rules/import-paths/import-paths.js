import { existsSync } from "node:fs";
import path from "node:path";

import {
	getLine,
	getModuleReferences,
	getSourceFiles,
	parseSourceFile,
	relativePath,
	runCheck,
	toPosix,
} from "../../lib/common.js";

const DEFAULT_START_PATH = "src";
const ALIAS_PREFIX = "~/";

function isRelativeSpecifier(specifier) {
	return (
		specifier === "." ||
		specifier === ".." ||
		specifier.startsWith("./") ||
		specifier.startsWith("../")
	);
}

function isAliasSpecifier(specifier) {
	return specifier === "~" || specifier.startsWith(ALIAS_PREFIX);
}

function isLocalSpecifier(specifier) {
	return isRelativeSpecifier(specifier) || isAliasSpecifier(specifier);
}

function cleanSpecifier(specifier) {
	return specifier.split(/[?#]/, 1)[0];
}

export function resolveTarget(root, file, specifier) {
	const clean = cleanSpecifier(specifier);
	if (clean === "~") {
		return path.join(root, "src");
	}
	if (clean.startsWith(ALIAS_PREFIX)) {
		return path.resolve(
			path.join(root, "src"),
			clean.slice(ALIAS_PREFIX.length),
		);
	}
	if (isRelativeSpecifier(clean)) {
		return path.resolve(path.dirname(file), clean);
	}
	return null;
}

function countParentSegments(relative) {
	let count = 0;
	for (const segment of relative.split("/")) {
		if (segment !== "..") {
			break;
		}
		count += 1;
	}
	return count;
}

function toRelativeSpecifier(relative) {
	if (!relative) {
		return "./";
	}
	return relative.startsWith("../") ? relative : `./${relative}`;
}

function toAliasSpecifier(root, target) {
	const relative = toPosix(path.relative(path.join(root, "src"), target));
	return relative ? `${ALIAS_PREFIX}${relative}` : "~";
}

function isInside(root, target) {
	const src = path.join(root, "src");
	return target === src || target.startsWith(`${src}${path.sep}`);
}

function findLevel(root, file) {
	const routes = path.join(root, "src/routes");
	for (
		let dir = path.dirname(file);
		dir.startsWith(routes + path.sep);
		dir = path.dirname(dir)
	) {
		if (
			existsSync(path.join(dir, "index.tsx")) ||
			existsSync(path.join(dir, "index.jsx"))
		)
			return dir;
	}
	return null;
}

export function getImportPathIssue(root, file, specifier) {
	if (!isLocalSpecifier(specifier)) {
		return null;
	}

	const target = resolveTarget(root, file, specifier);
	if (!target) {
		return null;
	}

	const relative = toPosix(path.relative(path.dirname(file), target));
	const parentSegments = countParentSegments(relative);
	const insideSrc = isInside(root, target);

	if (!insideSrc) {
		if (
			relativePath(root, file).startsWith("src/libs/backend-client/") &&
			relativePath(root, target).startsWith("backend/contract/") &&
			isRelativeSpecifier(specifier)
		) return null;
		return {
			message: isAliasSpecifier(specifier)
				? `Алиас "~" должен указывать внутрь src: "${specifier}".`
				: `Локальный импорт выходит за пределы src: "${specifier}".`,
		};
	}

	const source = relativePath(root, file);
	const feature = relativePath(root, target).match(/^src\/features\/[^/]+/u)?.[0];
	if (feature && !source.startsWith(`${feature}/`)) {
		if (isAliasSpecifier(specifier)) return null;
		const suffix = specifier.slice(cleanSpecifier(specifier).length);
		const expected = toAliasSpecifier(root, target) + suffix;
		return {
			message: `Импорт из другой фичи должен идти через алиас "~": замените "${specifier}" на "${expected}".`,
			expected,
		};
	}

	if (
		source.startsWith("src/routes/") &&
		!/(^|\/)__tests?__\/|\.(test|spec)\.[jt]sx?$/.test(source)
	) {
		const view = /\/index\.[jt]sx$/.test(source);
		const owner = findLevel(root, file);
		const sameLevel =
			owner && (target === owner || target.startsWith(owner + path.sep));
		// Допустимость доступа к внутренностям детей проверяет child-internals.
		if (!view && sameLevel) return null;
		const localView = view && parentSegments === 0;
		const suffix = specifier.slice(cleanSpecifier(specifier).length);
		const expected =
			(localView
				? toRelativeSpecifier(relative)
				: toAliasSpecifier(root, target)) + suffix;
		if (localView === isAliasSpecifier(specifier)) {
			const reason = localView
				? "Импорт View внутри уровня должен быть относительным"
				: 'Используйте алиас "~"';
			return {
				message: `${reason}: замените "${specifier}" на "${expected}".`,
				expected,
			};
		}
		return null;
	}

	if (parentSegments >= 2 && isRelativeSpecifier(specifier)) {
		return {
			message: `Импорт выше соседней папки должен идти через алиас "~": замените "${specifier}" на "${toAliasSpecifier(root, target)}".`,
			expected: toAliasSpecifier(root, target),
		};
	}

	if (parentSegments < 2 && isAliasSpecifier(specifier)) {
		const expected = toRelativeSpecifier(relative);
		return {
			message: `Импорт из текущей или соседней папки должен быть относительным: замените "${specifier}" на "${expected}".`,
			expected,
		};
	}

	return null;
}

/**
 * В страницах относительные пути разрешены внутри уровня компонента.
 * В остальных областях импорт файла выше соседней папки оформляется через алиас `~`,
 * а импорт из текущей/соседней папки и вглубь — относительным путём.
 */
export function checkImportPaths(root, startPath = DEFAULT_START_PATH) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (path.extname(file) === ".css") {
			continue;
		}

		const sourceFile = parseSourceFile(file);

		for (const reference of getModuleReferences(sourceFile)) {
			const issue = getImportPathIssue(root, file, reference.specifier);
			if (issue) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: issue.message,
				});
			}
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "import-paths", checkImportPaths, DEFAULT_START_PATH);
