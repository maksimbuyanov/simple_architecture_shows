import path from "node:path";

export const within = (file, dir) => !dir || file === dir || file.startsWith(`${dir}/`);
export const matches = (spec, packages) => packages.some((name) => within(spec, name));
export const join = path.posix.join;

export function link(ctx, item, ref) {
	const { config, files } = ctx;
	const spec = ref.spec.replace(/(.+?)[?#].*$/, "$1");
	ref.alias = within(spec, config.alias);
	ref.relative = /^\.{1,2}(\/|$)/.test(spec);
	if (!ref.alias && !ref.relative && !spec.startsWith("/")) return;
	const target = ref.alias
		? path.posix.normalize(spec.slice(config.alias.length + 1))
		: spec.startsWith("/")
			? spec
			: join(item.dir, spec);
	ref.path = target;
	if ([...ctx.skipped].some((dir) => within(target, dir))) return;
	ref.outside = /^(\.\.(\/|$)|\/)/.test(target);
	ref.target = files.get(target);
	for (const ext of [".ts", ".tsx", ".js", ".jsx", ".mts", ".mjs", ".cts", ".cjs"]) {
		ref.target ??= files.get(target + ext);
	}
	for (const name of [config.view, config.entry, "index.ts", "index.js", "index.jsx"]) {
		ref.target ??= files.get(join(target, name));
	}
	ref.to =
		ref.target ??
		describe(ctx, {
			file: target,
			name: path.posix.basename(target),
			dir: path.posix.dirname(target),
		});
}

export function describe(ctx, item) {
	const { config, scopes, files } = ctx;
	const { file } = item;
	const scope = [...scopes.keys()].findLast((s) => within(file, s));
	const parts = (scope ? file.slice(scope.length + 1) : file).split("/");
	const layer =
		config.pageFolders.includes(parts[0]) ||
		(scopes.get(scope) === "flows" && parts[0] === "routes")
			? "pages"
			: parts[0];
	const kind = config.main.includes(file) ? "main" : layer;
	const ui = ["pages", "features", "components"].includes(kind);
	const entity = (ui || kind === "libs") && parts[1] ? join(scope, parts[0], parts[1]) : null;
	const owners = [];
	if (ui && entity) {
		// Вход составной задачи может называться так же, как вход представления.
		let d = entity;
		if (files.has(join(d, config.view))) owners.push(d);
		for (const segment of parts.slice(2, -1)) {
			if (["logic", "tasks", "utils", "storages"].includes(segment)) break;
			d = join(d, segment);
			if (files.has(join(d, config.view))) owners.unshift(d);
		}
	}
	const [owner, parent] = owners;
	const rest = owner ? file.slice(owner.length + 1).split("/") : parts;
	const privateLogic = Boolean(owner && rest[0] === "logic");
	const area = privateLogic ? rest[1] : rest[0];
	const role =
		owner && file === join(owner, config.view)
			? "view"
			: kind !== "libs" && ["tasks", "utils", "storages"].includes(area)
				? area
				: privateLogic
					? "presenter"
					: kind;
	return Object.assign(item, {
		kind,
		scope,
		parts,
		entity,
		owners,
		owner,
		parent,
		rest,
		privateLogic,
		role,
		ui,
	});
}
