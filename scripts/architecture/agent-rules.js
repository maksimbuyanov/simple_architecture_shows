import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { isMainModule, relativePath } from "./lib/common.js";

export function readRules(root) {
	const dir = path.join(root, ".agents/rules");
	return readdirSync(dir)
		.filter((name) => name.endsWith(".md"))
		.sort()
		.map((name) => {
			const text = readFileSync(path.join(dir, name), "utf8").replaceAll(
				"\r\n",
				"\n",
			);
			const match = /^---\npaths: (.+)\nids: (.+)\n---\n([\s\S]+)$/.exec(text);
			if (!match) throw Error(`Проверьте заголовок .agents/rules/${name}`);
			const [, patterns, keys, body] = match;
			const paths = JSON.parse(patterns);
			const ids = JSON.parse(keys);
			for (const values of [paths, ids]) {
				if (
					!Array.isArray(values) ||
					!values.length ||
					values.some((v) => typeof v !== "string" || !v.trim())
				)
					throw Error(`Проверьте paths и ids в ${name}`);
			}
			return { name, paths, ids, body: body.trim() };
		});
}

export function selectRules(rules, file) {
	return rules.filter((rule) =>
		rule.paths.some((pattern) => path.posix.matchesGlob(file, pattern)),
	);
}

export function groupRules(rules, files) {
	const groups = new Map();
	for (const file of new Set(files)) {
		const selected = selectRules(rules, file);
		for (const rule of selected.length ? selected : [null]) {
			if (!groups.has(rule)) groups.set(rule, []);
			groups.get(rule).push(file);
		}
	}
	return groups;
}

if (isMainModule(import.meta.url)) {
	const root = process.cwd();
	const files = process.argv.slice(2);
	if (!files.length) throw Error("Укажите хотя бы один путь к файлу.");
	const paths = files.map((file) =>
		relativePath(root, path.resolve(root, file)),
	);
	for (const [rule, targets] of groupRules(readRules(root), paths)) {
		console.log(`\n${targets.join("\n")}`);
		if (!rule) console.log("Дополнительных правил нет.");
		else
			console.log(
				`.agents/rules/${rule.name} [${rule.ids.join(", ")}]\n${rule.body}`,
			);
	}
}
