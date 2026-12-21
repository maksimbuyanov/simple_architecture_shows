import { relativePath } from "../../lib/common.js";
import { resolveTarget } from "../import-paths/import-paths.js";
import { getPageName } from "../page-isolation/page-isolation.js";

export function collectImports(ctx, node, file, references) {
	const crossPageLines = [];
	const localImports = [];
	const { root, importers } = ctx;
	const page = getPageName(root, file);
	for (const { specifier, node: ref } of references) {
		const target = resolveTarget(root, file, specifier);
		if (!target) continue;
		const targetPage = getPageName(root, target);
		if (targetPage && targetPage !== page) {
			crossPageLines.push(ref.loc.start.line);
			continue;
		}
		localImports.push({ target, line: ref.loc.start.line, specifier });
		const component = importers.has(target)
			? target
			: target.replace(/[/\\]index(?:\.tsx)?$/, "");
		const consumers = importers.get(component);
		if (!consumers) continue;
		const owner = ctx.nodes.get(component).parent;
		for (let current = node; current; current = current.parent) {
			if (current.dir === component) break;
			if (current === owner) {
				consumers.add(file);
				break;
			}
		}
	}
	return { crossPageLines, localImports };
}

export function checkPlacement(ctx) {
	const errors = [];
	for (const [dir, files] of ctx.importers) {
		const { parent, entry } = ctx.nodes.get(dir);
		if (parent.incomplete) continue;
		if ([...files].some((file) => ctx.owners.get(file) !== parent)) continue;
		errors.push({
			file: relativePath(ctx.root, entry),
			line: 1,
			message: files.size
				? "Компонент используется только на уровне владельца. Перенесите его из components/ к index.tsx."
				: "У компонента в components/ нет потребителей.",
		});
	}
	return errors;
}
