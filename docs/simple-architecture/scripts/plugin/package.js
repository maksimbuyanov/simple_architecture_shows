import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const kit = fileURLToPath(new URL("../../", import.meta.url));
const template = path.join(kit, "scripts/plugin/template");
const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const save = (file, data) => writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
const manifest = read(path.join(template, "plugin.json"));
const out = path.resolve(process.argv[2] ?? "simple-arch-release");
if (
	["scripts", "addons", "src"].some((dir) => {
		const folder = path.join(kit, dir);
		return out === folder || out.startsWith(folder + path.sep);
	})
)
	throw Error("Выберите каталог сборки вне исходников комплекта.");
mkdirSync(out, { recursive: true });
const build = mkdtempSync(path.join(out, `${manifest.name}-${manifest.version}-`));
const plugin = path.join(build, "plugins", manifest.name);
const home = path.join(plugin, "skills", manifest.name);
const copy = (from, to) =>
	cpSync(from, to, {
		recursive: true,
		filter: (f) => !["node_modules", ".DS_Store", ".git"].includes(path.basename(f)),
	});
copy(template, plugin);
for (const part of ["README.md", "structure.ts", "src", "scripts", "addons"])
	copy(path.join(kit, part), path.join(home, part));

const parser = fileURLToPath(import.meta.resolve("#parser"));
const vendor = path.join(home, "vendor");
mkdirSync(vendor);
copy(parser, path.join(vendor, "parser.js"));
const license = path.resolve(
	path.dirname(parser),
	path.basename(parser) === "parser.js" ? "LICENSE-babel-parser" : "../LICENSE",
);
copy(license, path.join(vendor, "LICENSE-babel-parser"));
const pkg = read(path.join(kit, "package.json"));
delete pkg.dependencies;
pkg.imports["#parser"] = "./vendor/parser.js";
save(path.join(home, "package.json"), pkg);

const catalog = path.join(build, ".agents/plugins");
mkdirSync(catalog, { recursive: true });
save(path.join(catalog, "marketplace.json"), {
	name: "simple-architecture",
	plugins: [
		{
			name: manifest.name,
			source: { source: "local", path: `./plugins/${manifest.name}` },
			policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
			category: "Productivity",
		},
	],
});
writeFileSync(
	path.join(build, "README.md"),
	"# Simple Architecture\n\n[Обзор и запуск](plugins/simple-arch/skills/simple-arch/README.md) · [Подключение](plugins/simple-arch/skills/simple-arch/scripts/plugin/README.md)\n",
);
execFileSync("tar", [
	"-czf",
	path.join(out, "simple-arch.tar.gz"),
	"-C",
	out,
	path.basename(build),
]);
console.log(build);
