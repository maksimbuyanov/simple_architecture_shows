import path from "node:path";

export const within = (file, dir) => !dir || file === dir || file.startsWith(`${dir}/`);
export const matches = (spec, packages) => packages.some((name) => within(spec, name));
export const join = path.posix.join;

export function link(ctx, item, ref) {
	const { config, files } = ctx;
	if (!ref.spec) return;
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
	ref.outside = /^(\.\.(\/|$)|\/)/.test(target);
	if (!ref.outside) ref.target = files.get(target);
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
			? "routes"
			: parts[0];
	const kind = /^main\.[jt]sx?$/.test(file) ? "main" : layer;
	const ui = ["routes", "features", "components"].includes(kind);
	const entity = (ui || kind === "libs") && parts[1] ? join(scope, parts[0], parts[1]) : null;
	const owners = [];
	if (ui && entity) {
		// Вход составной task может называться так же, как вход представления.
		let d = entity;
		if (kind !== "features" && files.has(join(d, config.view))) owners.push(d);
		let collection = false;
		for (const segment of parts.slice(2, -1)) {
			if (["logic", "tasks", "utils", "storages"].includes(segment) && !collection) break;
			collection = !collection && segment === "components";
			d = join(d, segment);
			if (files.has(join(d, config.view))) owners.unshift(d);
		}
	}
	const [owner, parent] = owners;
	const rest = owner
		? file.slice(owner.length + 1).split("/")
		: kind === "features"
			? parts.slice(2)
			: parts;
	const privateLogic = Boolean(owner && rest[0] === "logic");
	const area = privateLogic ? rest[1] : rest[0];
	const role = file.endsWith(".css")
		? "style"
		: owner && /^types\.[jt]s$/.test(item.name) && item.dir === owner
			? "types"
			: owner && file === join(owner, config.view)
				? "view"
				: kind !== "libs" && ["tasks", "utils", "storages"].includes(area)
					? area
					: privateLogic
						? "presenter"
						: kind;
	const section = privateLogic ? rest.slice(1) : rest;
	const functionDir =
		["tasks", "utils", "logic"].includes(role) && section.length > 2
			? join(owner ?? entity ?? scope, privateLogic ? "logic" : "", section[0], section[1])
			: null;
	return Object.assign(item, {
		functionDir,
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
