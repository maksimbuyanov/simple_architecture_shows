import path from "node:path";
import { join } from "../engine/tree.js";

import { checkLibraries } from "./libraries.js";

const resources = ["tasks", "utils", "storages"];
const sourceFile = /\.(?:[jt]sx?|css)$/;
const css = (name) => name.endsWith(".css");
const base = path.posix.basename;

export function finish(ctx, issue) {
	const {
		config: { view, entry, presenter, pageFolders },
		dirs,
		names,
		children,
		files,
		scopes,
	} = ctx;
	const types = entry.endsWith(".js") ? "types.js" : "types.ts";
	const main = entry.endsWith(".js") ? /^main\.jsx?$/ : /^main\.tsx?$/;
	function requireFile(dir, name) {
		const file = join(dir, name);
		if (!files.has(file)) issue(file, `Добавьте обязательный файл ${file}.`);
	}
	function folder(dir, allowedDirs = [], allowedFile = () => false) {
		for (const name of names(dir))
			if (!sourceFile.test(name) || !allowedFile(name))
				issue(
					join(dir, name),
					`Файл не предусмотрен в ${dir || "корне исходников"}. Проверьте структуру слоя.`,
				);
		for (const sub of children(dir))
			if (allowedDirs && !allowedDirs.includes(base(sub)))
				issue(sub, `Папка ${sub} не предусмотрена схемой.`);
	}
	function functions(dir) {
		folder(dir, null, () => true);
		for (const sub of children(dir)) {
			requireFile(sub, entry);
			folder(sub, [], () => true);
		}
	}
	function shared(dir) {
		functions(join(dir, "tasks"));
		functions(join(dir, "utils"));
		folder(join(dir, "storages"), [], () => true);
	}
	function component(dir) {
		folder(dir, null, (n) => n === view || n === types || css(n));
		shared(dir);
		const logic = join(dir, "logic");
		if (dirs.has(logic)) {
			requireFile(logic, presenter);
			folder(logic, resources, (n) => n === presenter);
			shared(logic);
		}
		for (const child of children(dir)) {
			if (resources.includes(base(child)) || child === logic) continue;
			if (base(child) === "components") collection(child);
			else {
				requireFile(child, view);
				component(child);
			}
		}
	}
	function collection(dir) {
		folder(dir, null);
		for (const child of children(dir)) component(child);
	}
	if (!names("").some((n) => main.test(n)))
		issue(
			entry.endsWith(".js") ? "main.js" : "main.ts",
			"Добавьте единственную точку запуска main.",
		);
	if (!dirs.has("libs")) issue("libs", "Создайте обязательную папку libs/.");
	if (names("components").length || children("components").length)
		issue(
			"components",
			"Освободите корневую components/. Перенесите UI к владельцу, в feature или UI Kit.",
		);
	requireFile("app", view);
	const routers = names("app").filter((n) => /^router\.[jt]sx?$/.test(n));
	if (routers.length + Number(ctx.variants.has("app/router")) !== 1)
		issue("app", "Нужен один router или пара mobile и desktop в app/router/.");
	if (!names("app").some(css)) issue("app", "Добавьте глобальные стили App в файл .css.");
	folder(
		"app",
		["providers", ...(ctx.variants.has("app/router") ? ["router"] : [])],
		(n) => n === view || css(n) || routers.includes(n),
	);
	folder("app/providers", [], () => true);
	folder("app/router", ["mobile", "desktop"], () => true);
	for (const dir of children("app/router")) folder(dir, [], (n) => n === entry);
	functions("logic");
	checkLibraries(ctx, { folder, functions, requireFile });
	folder("modules", null);
	for (const [dir, kind] of scopes) {
		const flow = kind === "flows";
		const routes = flow ? ["routes"] : pageFolders;
		const allowed = [...resources, ...routes, "components"];
		if (!flow) allowed.push("features", "flows");
		if (!dir) allowed.push("app", "libs", "modules", "logic", "pages");
		folder(dir, allowed, (n) => (!dir ? main.test(n) : flow && n === entry));
		shared(dir);
		for (const name of [...routes, "components"]) collection(join(dir, name));
		if (flow) continue;
		folder(join(dir, "flows"), null);
		const features = join(dir, "features");
		folder(features, null);
		for (const feature of children(features)) {
			folder(feature, [...resources, "components"], (n) => n === entry);
			shared(feature);
			collection(join(feature, "components"));
		}
	}
}
