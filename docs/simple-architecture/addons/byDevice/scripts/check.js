import { join, within } from "../../../scripts/engine/tree.js";

export function findVariants({ files, dirs }) {
	const roots = new Set();
	function add(dir) {
		if (dirs.has(join(dir, "mobile")) || dirs.has(join(dir, "desktop"))) roots.add(dir);
	}
	add("app/router");
	for (const item of files.values()) if (item.role === "view") add(item.owner);
	return roots;
}

export function match(item, ctx) {
	return (
		item.owners.some((owner) => ctx.variants.has(owner)) ||
		(ctx.variants.has("app/router") && item.kind === "app")
	);
}

export function finish({ variants, files, config }, issue) {
	for (const root of variants) {
		const entry = root === "app/router" ? config.entry : config.view;
		for (const name of ["mobile", "desktop"]) {
			const file = join(root, name, entry);
			if (!files.has(file))
				issue(file, `Добавьте версию ${name} или оставьте один общий интерфейс.`);
			else if (root !== "app/router") {
				const owner = files.get(join(root, config.view));
				if (!owner.failure && !owner.refs.some((ref) => ref.target?.file === file && !ref.typeOnly))
					issue(owner.file, `Подключите версию ./${name} из View владельца.`);
			}
		}
	}
}

export function check(item, { variants, config }, issue) {
	for (const root of variants) {
		const mobile = join(root, "mobile");
		const desktop = join(root, "desktop");
		const other = within(item.file, mobile) ? desktop : within(item.file, desktop) ? mobile : null;
		for (const { to, line } of item.refs) {
			if (!to) continue;
			if (other && within(to.file, other))
				issue(
					item.file,
					`Перенесите общий код из ${other} в ${root}, чтобы обе версии могли его использовать.`,
					line,
				);
			else if (
				!other &&
				[mobile, desktop].some((dir) => within(to.file, dir)) &&
				item.file !== (root === "app/router" ? join("app", config.view) : join(root, config.view))
			)
				issue(item.file, "Версию устройства подключает только владелец.", line);
		}
	}
}
