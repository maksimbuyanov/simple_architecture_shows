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

const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx"]);

/**
 * Конфиг правила libs. Значения по умолчанию описывают этот проект;
 * при выносе правила в пакет их можно переопределить.
 */
export const DEFAULT_CONFIG = Object.freeze({
	/** Корень слоя libs относительно корня проекта (без завершающего слэша). */
	libsRoot: "src/libs",
	/** Папка с универсальным, не зависящим от фреймворка ядром модуля. */
	coreDir: "core",
	/** Папка с адаптерами под контракт потребителя (опциональна). */
	adaptersDir: "adapters",
	/** Префикс алиаса для абсолютных импортов. */
	aliasPrefix: "~/",
});

function libsPrefix(config) {
	return `${config.libsRoot}/`;
}

/**
 * Разбирает путь файла внутри src/libs на { module, segment }.
 * segment — первый сегмент после имени модуля: "core", "adapters" и т.д.
 * Возвращает null для путей вне src/libs.
 */
function getLibSegment(root, target, config) {
	const prefix = libsPrefix(config);
	const relative = toPosix(path.relative(root, target));
	if (!relative.startsWith(prefix)) {
		return null;
	}

	const parts = relative.slice(prefix.length).split("/");
	if (parts.length < 2 || !parts[0]) {
		return null;
	}

	return { module: parts[0], segment: parts[1] };
}

function resolveSpecifier(root, file, specifier, config) {
	const clean = specifier.split(/[?#]/, 1)[0];

	if (clean === "~") {
		return path.join(root, "src");
	}
	if (clean.startsWith(config.aliasPrefix)) {
		return path.resolve(root, "src", clean.slice(config.aliasPrefix.length));
	}
	if (
		clean === "." ||
		clean === ".." ||
		clean.startsWith("./") ||
		clean.startsWith("../")
	) {
		return path.resolve(path.dirname(file), clean);
	}

	return null;
}

/** Находится ли путь в заданном сегменте (core/adapters) любого модуля libs. */
function isInLibSegment(root, target, segment, config) {
	return getLibSegment(root, target, config)?.segment === segment;
}

/** Реакт и его подпути: ядро libs не должно зависеть от фреймворка. */
function isReactImport(specifier) {
	return (
		specifier === "react" ||
		specifier.startsWith("react/") ||
		specifier === "react-dom" ||
		specifier.startsWith("react-dom/")
	);
}

/**
 * Правило libs: core — универсальное, независимое от фреймворка ядро модуля.
 * Ядро может оборачивать браузерные API (это его задача), но оно защищено от
 * изменений адаптеров, поэтому:
 *  1. core не импортирует React;
 *  2. core не импортирует adapters (зависимость идёт adapters → core).
 *
 * Правило не требует наличия adapters/ (адаптеры опциональны) и не запрещает
 * модулю libs импортировать другой модуль libs.
 */
export function checkLibs(
	root,
	startPath = "src/libs",
	config = DEFAULT_CONFIG,
) {
	const diagnostics = [];

	for (const file of getSourceFiles(root, startPath)) {
		if (!SOURCE_EXTENSIONS.has(path.extname(file))) {
			continue;
		}

		const segment = getLibSegment(root, file, config);
		if (segment?.segment !== config.coreDir) {
			continue;
		}

		const sourceFile = parseSourceFile(file);
		for (const reference of getModuleReferences(sourceFile)) {
			if (isReactImport(reference.specifier)) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: `core не должен зависеть от React: импорт «${reference.specifier}» связывает ядро с фреймворком. Вынесите интеграцию с React в adapters/.`,
				});
				continue;
			}

			const target = resolveSpecifier(root, file, reference.specifier, config);
			if (target && isInLibSegment(root, target, config.adaptersDir, config)) {
				diagnostics.push({
					file: relativePath(root, file),
					line: getLine(sourceFile, reference.node),
					message: `core не должен импортировать adapters: «${reference.specifier}» направлен в обратную сторону. Зависимость идёт adapters → core.`,
				});
			}
		}
	}

	return diagnostics;
}

runCheck(import.meta.url, "libs", checkLibs, "src/libs");
