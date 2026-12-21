import { join } from "../engine/tree.js";

export const match = (item) => item.kind === "features";
export function finish({ files, scopes, children, config }, issue) {
	for (const [scope, kind] of scopes) {
		if (kind === "flows") continue;
		for (const dir of children(join(scope, "features"))) {
			const entry = join(dir, config.view);
			if (!files.has(entry)) issue(entry, "Добавьте публичный компонент фичи.");
		}
	}
	for (const item of files.values()) {
		for (const { to, line, path, alias } of item.refs) {
			if (to?.kind !== "features" || to.entity === item.entity) continue;
			if (path !== to.entity || !alias)
				issue(item.file, `Обращайтесь к фиче через ${config.alias}/${to.entity}.`, line);
		}
	}
}
