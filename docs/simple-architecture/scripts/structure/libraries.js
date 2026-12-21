import path from "node:path";
import { join } from "../engine/tree.js";

const base = path.posix.basename;
export function checkLibraries(
	{ children, config: { view, entry, libraryExports } },
	{ folder, functions, requireFile },
) {
	folder("libs", null);
	for (const dir of children("libs")) {
		const layers = ["core", "utils", "adapters"];
		for (const layer of layers) functions(join(dir, layer));
		const primitives = children(dir).filter(
			(sub) => dir === "libs/ui-kit" && !layers.includes(base(sub)),
		);
		for (const sub of primitives) requireFile(sub, view);
		folder(
			dir,
			[...layers, ...primitives.map((sub) => base(sub))],
			(n) => n === entry || libraryExports.includes(join(dir, path.posix.parse(n).name)),
		);
	}
}
