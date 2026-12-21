import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import defaults from "../defaults.json" with { type: "json" };

export function configure(options = {}) {
	if (!options || typeof options !== "object" || Array.isArray(options))
		throw Error("Настройки должны быть объектом JSON.");
	for (const [key, value] of Object.entries(options)) {
		if (!Object.hasOwn(defaults, key)) throw Error(`Неизвестный параметр ${key}`);
		if (key === "librarySources") {
			if (
				!value ||
				Array.isArray(value) ||
				typeof value !== "object" ||
				!Object.entries(value).every(
					([lib, paths]) =>
						/^libs\/[^/]+$/.test(lib) &&
						Array.isArray(paths) &&
						paths.every((p) => typeof p === "string" && p.startsWith("../")),
				)
			)
				throw Error("Укажите для каждой библиотеки список внешних каталогов относительно source.");
			continue;
		}
		const valid = Array.isArray(defaults[key])
			? Array.isArray(value) && value.every((v) => typeof v === "string" && v.length)
			: typeof value === typeof defaults[key] && value !== "";
		if (!valid) throw Error(`Проверьте параметр ${key}`);
	}
	const config = { ...defaults, ...options };
	if (!config.pageFolders.length || !Number.isInteger(config.maxLines) || config.maxLines < 0)
		throw Error("Задайте pageFolders и неотрицательный целый maxLines.");
	if (path.isAbsolute(config.source) || config.source.split(/[\\/]/).includes(".."))
		throw Error("source должен быть внутри корня проекта.");
	if (
		[...config.pageFolders, ...config.main, config.view, config.entry, config.presenter].some(
			(name) => name === "." || name === ".." || /[\\/]/.test(name),
		)
	)
		throw Error("Указывайте имена входов и каталогов без пути.");
	if (config.alias.endsWith("/")) throw Error("Укажите alias без конечного /.");
	config.folderName = new RegExp(config.folderPattern);
	config.handlerName = new RegExp(config.handlerPattern);
	config.fileName = new RegExp(config.filePattern);
	return config;
}

export function readOptions(root, file) {
	const location = path.resolve(root, file ?? "simple-architecture.json");
	if (!file && !existsSync(location)) return {};
	return JSON.parse(readFileSync(location, "utf8"));
}
