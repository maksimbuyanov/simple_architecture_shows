import { join, within } from "../../../scripts/engine/tree.js";

const devices = ["mobile", "desktop"];
export const match = (item) => item.ui || item.kind === "app";

export function finish({ files, dirs, config }, issue) {
	const roots = new Set(["app/router"]);
	for (const item of files.values()) {
		if (item.role === "view") roots.add(item.owner);
	}
	for (const root of roots) {
		const variants = devices.map((name) => join(root, name));
		const entry = root === "app/router" ? config.entry : config.view;
		if (!variants.some((dir) => dirs.has(dir))) continue;
		for (const dir of variants) {
			const file = join(dir, entry);
			if (!files.has(file)) issue(file, "Добавьте вторую композицию или оставьте общую версию.");
		}
	}
}

export function check(item, _ctx, issue) {
	const roots = item.kind === "app" ? ["app/router"] : item.owners;
	for (const root of roots) {
		for (const device of devices) {
			if (!within(item.file, join(root, device))) continue;
			const other = join(
				root,
				devices.find((name) => name !== device),
			);
			for (const { to, line } of item.refs)
				if (to && within(to.file, other))
					issue(item.file, "Вынесите общий код mobile и desktop на уровень выше.", line);
		}
	}
}
