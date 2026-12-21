import {readdirSync, readFileSync} from "node:fs";
import path from "node:path";
import {parseFile} from "./parse.js";
import {join} from "./tree.js";

export function scan(root, config) {
	const files = new Map(),
		dirs = new Set(),
		skipped = new Set();
	const subdirs = new Map();
	const base = path.resolve(root, config.source);
	function walk(dir) {
		for (const entry of readdirSync(path.join(base, dir), { withFileTypes: true }).sort((a, b) =>
			a.name.localeCompare(b.name),
		)) {
			const file = join(dir, entry.name);
			if (
				entry.isSymbolicLink() ||
				config.ignore.some(
					(glob) =>
						path.posix.matchesGlob(file, glob) ||
						(entry.isDirectory() &&
							glob.endsWith("/**") &&
							path.posix.matchesGlob(file, glob.slice(0, -3))),
				)
			)
				continue;
			if (entry.isDirectory()) {
				if (
					["modules", "flows"].includes(entry.name) &&
					(!dir || /^modules\/[^/]+$/.test(dir)) &&
					!config.addons.includes(entry.name)
				) {
					skipped.add(file);
					continue;
				}
				dirs.add(file);
				if (!subdirs.has(dir)) subdirs.set(dir, []);
				subdirs.get(dir).push(file);
				walk(file);
			} else if (entry.isFile() && /\.[cm]?[jt]sx?$/.test(file)) {
				const source = readFileSync(path.join(base, file), "utf8");
				const item = {
					file,
					dir,
					name: entry.name,
					lines: source.trimEnd().split("\n").length,
					refs: [],
					body: [],
				};
				try {
					Object.assign(item, parseFile(file, source));
				} catch (error) {
					item.failure = error;
				}
				files.set(file, item);
			}
		}
	}
	walk("");
	if (!files.size)
		throw Error(`Нет исходников JS/TS в ${base}. Проверьте source, ignore и addons.`);
	const children = (dir) => subdirs.get(dir) ?? [];
	return { files, dirs, children, skipped, config, scopes: new Map([["", "root"]]) };
}
