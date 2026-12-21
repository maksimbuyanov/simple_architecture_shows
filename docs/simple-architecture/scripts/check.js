import path from "node:path";
import { analyze } from "./engine/analyze.js";
import { readOptions } from "./engine/config.js";

const json = process.argv.includes("--json");
try {
	const flags = {};
	for (const arg of process.argv.slice(2)) {
		if (arg === "--json") continue;
		const found = /^--(root|config|path|addons)=(.+)$/.exec(arg);
		if (!found)
			throw Error(
				`Ожидается --root=... --config=... --path=... --addons=... или --json. Получено ${arg}`,
			);
		flags[found[1]] = found[2];
	}
	const root = path.resolve(flags.root ?? ".");
	const options = readOptions(root, flags.config);
	if (flags.addons) options.addons = flags.addons.split(",");
	const target = flags.path
		? path.relative(root, path.resolve(root, flags.path)).split(path.sep).join("/")
		: "";
	const result = await analyze(root, options, target);
	if (json) console.log(JSON.stringify(result, null, 2));
	else {
		console.log(`Simple Architecture · ${result.source} · файлов в проекте ${result.files}`);
		for (const [name, count] of Object.entries(result.coverage))
			console.log(`  ${name} · файлов ${count}`);
		for (const dir of result.skipped) console.log(`  пропущено ${dir} (расширение выключено)`);
		for (const e of result.errors)
			console.error(`[${e.rule}] ${e.file}:${e.line} — ${e.message} → ${e.doc}`);
		console.log(
			`Замечаний: ${result.errors.length}${result.incomplete ? " · анализ неполный" : ""}`,
		);
	}
	process.exitCode = result.incomplete ? 2 : result.errors.length ? 1 : 0;
} catch (error) {
	if (json) console.log(JSON.stringify({ incomplete: true, error: error.message }));
	else console.error(error.message);
	process.exitCode = 2;
}
