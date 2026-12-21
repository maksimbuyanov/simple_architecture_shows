import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const out = path.resolve(process.argv[2] ?? "simple-arch-release");
const manifest = JSON.parse(
	readFileSync("scripts/plugin/template/plugin.json", "utf8"),
);
mkdirSync(out, { recursive: true });
const build = path.join(out, `simple-arch-${manifest.version}-${Date.now()}`);
const plugin = path.join(build, "plugins/simple-arch");
const home = path.join(plugin, "skills/simple-arch");
const copy = (source, target) =>
	cpSync(source, target, {
		recursive: true,
		filter: (f) => path.basename(f) !== ".DS_Store",
	});
const json = (target, data) =>
	writeFileSync(target, JSON.stringify(data, null, 2));
copy("scripts/plugin/template", plugin);
for (const source of [
	"scripts/architecture",
	"docs/architecture",
	".agents/rules",
])
	copy(source, path.join(home, source));
json(path.join(home, "package.json"), { private: true, type: "module" });
const parser = path.dirname(
	fileURLToPath(import.meta.resolve("@babel/parser")),
);
copy(path.join(parser, "index.js"), path.join(home, "vendor/parser.js"));
copy(
	path.join(parser, "../LICENSE"),
	path.join(home, "vendor/LICENSE-babel-parser"),
);
const common = path.join(home, "scripts/architecture/lib/common.js");
const original = readFileSync(common, "utf8");
if (!original.includes('"@babel/parser"'))
	throw Error("Проверьте зависимость парсера");
writeFileSync(
	common,
	original.replace('"@babel/parser"', '"../../../vendor/parser.js"'),
);
const catalog = path.join(build, ".agents/plugins");
mkdirSync(catalog, { recursive: true });
json(path.join(catalog, "marketplace.json"), {
	name: "simple-architecture",
	plugins: [
		{
			name: manifest.name,
			source: { source: "local", path: "./plugins/simple-arch" },
			policy: { installation: "AVAILABLE", authentication: "ON_INSTALL" },
			category: "Productivity",
		},
	],
});
copy("scripts/plugin/README.md", path.join(build, "README.md"));
execFileSync("tar", [
	"-czf",
	path.join(out, "simple-arch.tar.gz"),
	"-C",
	out,
	path.basename(build),
]);
console.log(build);
