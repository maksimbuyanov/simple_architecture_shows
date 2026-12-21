import { hook } from "../engine/names.js";
import { join, matches, within } from "../engine/tree.js";

const data = ["tasks", "storages", "utils", "logic"];
export function branchHook(item) {
	return (
		item.role === "utils" &&
		item.owner &&
		!item.privateLogic &&
		/^use[-_A-Z]/.test(item.functionDir?.split("/").at(-1) ?? item.name)
	);
}

export function isRouter(item, ctx) {
	return (
		/^app\/router\.[jt]sx?$/.test(item.file) ||
		(ctx.variants.has("app/router") &&
			["mobile", "desktop"].some(
				(device) => item.file === join("app/router", device, ctx.config.entry),
			))
	);
}

function allowed(item, ref, ctx) {
	const { to, typeOnly, path, names } = ref;
	const { role, kind, scope, owner } = item;
	const uiKit = to.entity === "libs/ui-kit";
	if (to.functionDir && !within(item.file, to.functionDir) && path !== to.functionDir) return false;
	if (to.role === "types" && (!typeOnly || item.owner !== to.owner)) return false;
	if (to.role === "style" && item.role === "style") return item.dir === to.dir || uiKit;
	if (to.role === "style")
		return (
			(role === "view" && owner === to.owner) ||
			(kind === "app" && to.kind === "app") ||
			(kind === "libs" && item.entity === to.entity)
		);
	if (role === "style") return uiKit;
	if (to.role === "presenter")
		return role === "view" && owner === to.owner && to.name === ctx.config.presenter;
	if (to.role === "view" && (item.owner === to.owner || item.owners.includes(to.owner)))
		return false;
	if (data.includes(kind)) {
		// Ресурсы области видимости зависят лишь от своих и родительских ресурсов.
		if (to.kind !== "libs" && !(data.includes(to.kind) && within(scope, to.scope))) return false;
	}
	if (role === "types")
		return typeOnly && (to.kind === "libs" || data.includes(to.role) || to.role === "features");
	if (role === "view") {
		return to.role === "view" || to.role === "types" || uiKit || to.role === "features";
	}
	if (role === "presenter" || data.includes(role)) {
		if (to.role === "view" || ["main", "app"].includes(to.kind)) return false;
		if (typeOnly) return true;
		if (uiKit && !["presenter", "logic"].includes(role) && !branchHook(item)) return false;
		if (
			["tasks", "storages", "utils"].includes(role) &&
			!branchHook(item) &&
			(to.role === "logic" ||
				branchHook(to) ||
				names.some(
					(n) => !n.typeOnly && hook(n.name) && !(role === "storages" && to.kind === "libs"),
				))
		)
			return false;
		return data.includes(to.role) || to.role === "libs" || to.role === "features";
	}
	return true;
}

export function check(item, ctx, issue) {
	for (const ref of item.refs) {
		if (!ref.spec || ref.outside) continue;
		if (!ref.to) {
			if (
				matches(ref.spec, ctx.config.uiImports) &&
				(item.role === "storages" || (item.role === "utils" && !branchHook(item)))
			)
				issue(item.file, "UI-пакеты доступны только коду интерфейса и общим hooks.", ref.line);
			continue;
		}
		if (!allowed(item, ref, ctx))
			issue(
				item.file,
				`Роль ${item.role} не допускает импорт «${ref.spec}» (${ref.to.role}). Проверьте владельца и назначение файла.`,
				ref.line,
			);
	}
}
