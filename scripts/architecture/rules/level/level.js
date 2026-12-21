import { existsSync } from "node:fs";
import path from "node:path";

import {
	DEFAULT_START_PATH,
	getSourceFiles,
	isMainModule,
	parseCheckArguments,
	relativePath,
} from "../../lib/common.js";
import { checkFile } from "./check-file.js";
import { finalRules } from "./registry.js";
import { printReport } from "./report.js";

function findOwner(nodes, dir) {
	for (
		let current = dir;
		current !== path.dirname(current);
		current = path.dirname(current)
	) {
		if (nodes.has(current)) return nodes.get(current);
	}
}

function visit(ctx, node) {
	for (const file of node.files) checkFile(ctx, node, file);
	for (const child of node.children) visit(ctx, child);
}

export function checkLevels(root, startPath) {
	return analyzeLevels(root, startPath).errors;
}

export function analyzeLevels(root, startPath = DEFAULT_START_PATH) {
	const base = path.resolve(root, DEFAULT_START_PATH);
	const target = path.resolve(root, startPath);
	if (
		!existsSync(target) ||
		(target !== base && !target.startsWith(base + path.sep))
	)
		throw Error("Укажите существующий путь внутри src/routes.");
	const nodes = new Map();
	const ctx = {
		root,
		nodes,
		owners: new Map(),
		importers: new Map(),
		errors: [],
	};
	const files = getSourceFiles(root, base).filter(
		(file) =>
			/\.[jt]sx?$/.test(file) &&
			!/(^|\/)__tests?__\/|\.(test|spec)\.[jt]sx?$/.test(
				relativePath(root, file),
			),
	);
	for (const entry of files) {
		if (path.basename(entry) !== "index.tsx") continue;
		const dir = path.dirname(entry);
		nodes.set(dir, { dir, entry, files: [entry], children: [] });
	}
	const roots = [];
	for (const node of nodes.values()) {
		node.parent = findOwner(nodes, path.dirname(node.dir));
		if (!node.parent) {
			roots.push(node);
			continue;
		}
		node.parent.children.push(node);
		if (relativePath(node.parent.dir, node.dir).startsWith("components/"))
			ctx.importers.set(node.dir, new Set());
	}
	for (const file of files) {
		const owner = findOwner(nodes, path.dirname(file));
		if (!owner) continue;
		ctx.owners.set(file, owner);
		if (owner.entry !== file) owner.files.push(file);
	}
	for (const node of roots) visit(ctx, node);
	for (const [rule, check] of Object.entries(finalRules)) {
		for (const item of check(ctx)) ctx.errors.push({ line: 1, ...item, rule });
	}
	const scope = findOwner(nodes, target)?.dir ?? target;
	return {
		components: nodes.size,
		files: ctx.owners.size,
		incomplete: roots.some((node) => node.incomplete),
		errors: ctx.errors.filter((error) =>
			path.resolve(root, error.file).startsWith(scope + path.sep),
		),
	};
}

if (isMainModule(import.meta.url)) {
	try {
		const { root, startPath, targets } = parseCheckArguments();
		if (targets.length > 1) throw Error("Укажите один путь.");
		const errors = checkLevels(root, startPath);
		printReport(errors);
		if (errors.length) process.exitCode = 1;
	} catch (error) {
		console.error(error.message);
		process.exitCode = 1;
	}
}
