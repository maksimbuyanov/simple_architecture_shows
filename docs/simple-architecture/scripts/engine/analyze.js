import { layers } from "../layers.js";
import { configure } from "./config.js";
import { scan } from "./scan.js";
import { describe, join, link, within } from "./tree.js";

const available = ["modules", "flows", "byDevice"];
export async function analyze(root, options = {}, target = "") {
	const config = configure(options);
	for (const key of config.addons)
		if (!available.includes(key)) throw Error(`Неизвестное расширение ${key}`);
	const ctx = scan(root, config);
	const units = { ...layers };
	for (const key of available.filter((name) => config.addons.includes(name))) {
		const addon = await import(`../../addons/${key}/scripts/check.js`);
		addon.prepare?.(ctx);
		units[key] = addon;
	}
	const items = [...ctx.files.values()];
	for (const item of items) describe(ctx, item);
	for (const item of items) for (const ref of item.refs) link(ctx, item, ref);
	const errors = [],
		coverage = {};
	const selected = (file) => within(join(config.source, file), target);
	if (!items.some((i) => selected(i.file)))
		throw Error(`В указанном пути нет проверяемых файлов: ${target}`);
	function report(rule, doc) {
		return (file, message, line = 1) => {
			if (selected(file))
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
	for (const [name, unit] of Object.entries(units)) {
		const doc = available.includes(name)
			? `addons/${name}/scripts/README.md`
			: `scripts/${name}/README.md`;
		const issue = report(name, doc);
		const subset = unit.match ? items.filter((i) => unit.match(i, ctx)) : items;
		coverage[name] = subset.filter((i) => selected(i.file)).length;
		for (const item of subset) unit.check?.(item, ctx, issue);
		unit.finish?.(ctx, issue);
	}
	return {
		source: config.source,
		files: items.length,
		coverage,
		skipped: [...ctx.skipped],
		incomplete,
		errors,
	};
}
