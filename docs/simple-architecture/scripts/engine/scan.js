import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseFile } from "./parse.js";
import { parseStyles } from "./styles.js";
import { join } from "./tree.js";

function readFile(base, dir, name) {
	const file = join(dir, name);
	const source = readFileSync(path.join(base, file), "utf8");
	const lines = source.trimEnd().split("\n").length;
	try {
		return {
			file,
			dir,
			name,
			lines,
			...(file.endsWith(".css") ? parseStyles(source) : parseFile(file, source)),
		};
	} catch (failure) {
		return { file, dir, name, lines, body: [], refs: [], failure };
	}
}

export function scan(root, config) {
	const files = new Map();
	const dirs = new Set();
	const subdirs = new Map();
	const contents = new Map();
	const base = path.resolve(root, config.source);

	function walk(dir) {
		const children = [];
		const names = [];
		contents.set(dir, names);
		subdirs.set(dir, children);
		const entries = readdirSync(path.join(base, dir), { withFileTypes: true });
		for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
			const { name } = entry;
			if (entry.isDirectory()) {
				if (["node_modules", "__test__", "__tests__"].includes(name)) continue;
				const child = join(dir, name);
				children.push(child);
				dirs.add(child);
				walk(child);
			} else if (
				entry.isFile() &&
				!name.startsWith(".") &&
				!/\.(test|spec|d)\.[cm]?[jt]sx?$/.test(name)
			) {
				names.push(name);
				if (!/\.([cm]?[jt]sx?|css)$/.test(name)) continue;
				const item = readFile(base, dir, name);
				files.set(item.file, item);
			}
		}
	}
	walk("");
	const children = (dir) => subdirs.get(dir) ?? [];
	const scopes = new Map([["", "root"]]);
	for (const dir of children("modules")) scopes.set(dir, "modules");
	for (const parent of [...scopes.keys()]) {
		for (const dir of children(join(parent, "flows"))) scopes.set(dir, "flows");
	}
	return { files, dirs, children, config, scopes, names: (dir) => contents.get(dir) ?? [] };
}
