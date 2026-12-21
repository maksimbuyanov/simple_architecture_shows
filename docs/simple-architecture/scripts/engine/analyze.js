import { checksFor, layers } from "../layers.js";
import { configure } from "./config.js";
import { buildGraph } from "./graph.js";
import { scan } from "./scan.js";
import { describe, join, link, within } from "./tree.js";

export function analyze(root, options = {}, target = "", includeGraph = false) {
	const config = configure(options);
	const ctx = scan(root, config);
	const items = [...ctx.files.values()];
	for (const item of items) describe(ctx, item);
	for (const item of items) for (const ref of item.refs) link(ctx, item, ref);
	const errors = [],
		coverage = {};
	const selected = (file) => within(join(config.source, file), target);
	const count = items.filter((item) => selected(item.file)).length;
	function report(rule, doc) {
		return (file, message, line = 1) => {
			if (selected(file) || (ctx.dirs.has(file) && within(target, join(config.source, file))))
				errors.push({ rule, file: join(config.source, file), line, message, doc });
		};
	}
	let incomplete = false;
	for (const { file, failure } of items) {
		if (!failure) continue;
		incomplete = true;
		errors.push({
			rule: "parse",
			file: join(config.source, file),
			line: failure.loc?.line ?? 1,
			message: failure.message,
			doc: "scripts/engine/README.md",
		});
	}
	ctx.incomplete = incomplete;
	for (const [name, unit] of Object.entries(checksFor(ctx))) {
		const doc = Object.hasOwn(layers, name)
			? `scripts/${name}/README.md`
			: `addons/${name}/scripts/README.md`;
		const issue = report(name, doc);
		const subset = unit.match ? items.filter((i) => unit.match(i, ctx)) : items;
		coverage[name] = subset.filter((i) => selected(i.file)).length;
		for (const item of subset) unit.check?.(item, ctx, issue);
		unit.finish?.(ctx, issue);
	}
	if (!count && !errors.length)
		throw Error(`Не нашёл исходников по пути ${target || config.source}`);
	return {
		source: config.source,
		files: count,
		coverage,
		incomplete,
		errors,
		...(includeGraph ? { graph: buildGraph(ctx) } : {}),
	};
}
