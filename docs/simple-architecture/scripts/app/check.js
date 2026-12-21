import { isRouter } from "../access/check.js";
import { join, within } from "../engine/tree.js";

export const match = (item) => item.kind === "app";
export function check(item, ctx, issue) {
	const root = item.file === join("app", ctx.config.view);
	const provider = within(item.file, "app/providers");
	const router = isRouter(item, ctx);
	if (root && !item.failure) {
		const dependencies = item.refs
			.filter((r) => !r.typeOnly)
			.map((r) => r.target)
			.filter(Boolean);
		if (!dependencies.some((to) => to.dir === "app" && to.role === "style"))
			issue(item.file, "Подключите глобальные стили App.");
		const expected = ctx.variants.has("app/router") ? 2 : 1;
		if (new Set(dependencies.filter((to) => isRouter(to, ctx))).size !== expected)
			issue(item.file, "Подключите router или обе версии router в App.");
	}
	for (const { to, line, path } of item.refs) {
		if (!to || to.kind === "libs") continue;
		if (to.kind === "app") {
			if (within(to.file, "app/providers") && !(root || provider))
				issue(item.file, "Providers подключайте в App или другом provider.", line);
			if (to.role === "style" && !root && item.role !== "style")
				issue(item.file, "Глобальные стили подключайте в App.", line);
			continue;
		}
		if (
			router &&
			((to.kind === "routes" && path === to.entity) ||
				(ctx.scopes.get(to.scope) === "flows" && path === to.scope))
		)
			continue;
		if (root && (to.kind === "features" || to.kind === "components")) continue;
		issue(
			item.file,
			"Подключайте routes и flows в router, UI фич в App. Перенесите бизнес-зависимости в presenter.",
			line,
		);
	}
}
export function finish({ files }, issue) {
	for (const item of files.values()) {
		for (const { to, line, path } of item.refs) {
			if (to?.kind === "main") issue(item.file, "Внутренние слои не импортируют main.", line);
			if (to?.kind === "app" && item.kind !== "app" && !(item.kind === "main" && path === "app"))
				issue(item.file, "Только main подключает App через публичный вход.", line);
		}
	}
}
