import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import defaults from "../defaults.json" with { type: "json" };

const patterns = new Map([
	["kebab-case", /^[a-z0-9]+(-[a-z0-9]+)*$/],
	["camelCase", /^[a-z][a-zA-Z0-9]*$/],
	["snake_case", /^[a-z0-9]+(_[a-z0-9]+)*$/],
]);

function strings(value) {
	return (
		Array.isArray(value) &&
		value.every((item) => typeof item === "string" && item.trim().length > 0)
	);
}

function validOption(key, value) {
	if (key === "librarySources") {
		return (
			value &&
			typeof value === "object" &&
			!Array.isArray(value) &&
			Object.entries(value).every(
				([lib, paths]) =>
					/^libs\/[^/]+$/.test(lib) && strings(paths) && paths.every((p) => p.startsWith("../")),
			)
		);
	}
	if (key === "libraryExports")
		return (
			strings(value) &&
			value.every((p) => /^libs\/[^/]+\/[^/]+(?:\/[^/]+)*$/.test(p) && !p.split("/").includes(".."))
		);
	if (Array.isArray(defaults[key])) return strings(value);
	return typeof value === "string" && value.trim().length > 0;
}

export function configure(options = {}) {
	if (!options || typeof options !== "object" || Array.isArray(options))
		throw Error("В simple-architecture.json ожидается объект с настройками проекта.");
	for (const [key, value] of Object.entries(options)) {
		if (!Object.hasOwn(defaults, key))
			throw Error(`Уберите неизвестную настройку «${key}» из simple-architecture.json.`);
		if (!validOption(key, value))
			throw Error(`Проверьте значение «${key}» в simple-architecture.json.`);
	}
	const config = { ...defaults, ...options };
	if (path.isAbsolute(config.source) || config.source.split(/[\\/]/).includes(".."))
		throw Error("Укажите папку исходников внутри проекта.");
	if (
		!config.pageFolders.length ||
		[...config.pageFolders, config.view, config.entry].some(
			(name) => name === "." || name === ".." || /[\\/]/.test(name),
		)
	)
		throw Error("Укажите имена папок routes и входных файлов без пути.");
	if (/[\\/]/.test(config.alias) || [".", ".."].includes(config.alias))
		throw Error("Укажите один алиас без слешей.");
	if (!/\.[jt]sx?$/.test(config.view) || !/\.[jt]s$/.test(config.entry))
		throw Error("Укажите расширение .js или .ts для entry, для view также допустимы .jsx и .tsx.");
	if (
		config.pageFolders.some((n) =>
			[
				"pages",
				"app",
				"features",
				"logic",
				"tasks",
				"utils",
				"storages",
				"components",
				"modules",
				"flows",
				"libs",
			].includes(n),
		)
	)
		throw Error("В pageFolders нельзя указывать pages или имя другого слоя.");
	config.globalImports = [...config.globalImports, ...config.uiImports];
	config.fileName = patterns.get(config.filePattern) ?? new RegExp(config.filePattern);
	config.folderName = patterns.get(config.folderPattern) ?? new RegExp(config.folderPattern);
	config.presenter = config.entry.endsWith(".js") ? "presenter.js" : "presenter.ts";
	return config;
}

export function readOptions(root) {
	const file = path.join(root, "simple-architecture.json");
	return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
}
