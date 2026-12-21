import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { analyze } from "./engine/analyze.js";
import { readOptions } from "./engine/config.js";

const help = `node scripts/check.js [файл или папка] [--json] [--output файл] [--graph файл]
  --json     Отчёт в JSON вместо текста
  --output   Сохранить копию отчёта, включая замечания
  --graph    Сохранить весь граф зависимостей в JSON
  --help     Показать справку`;
const json = (value) => JSON.stringify(value, null, 2);

function render(report) {
	const kit = path.resolve(import.meta.dirname, "..");
	const lines = [[false, `Файлов в отчёте: ${report.files}`]];
	for (const [layer, count] of Object.entries(report.coverage)) {
		if (count) lines.push([false, `  ${layer} · ${count}`]);
	}
	for (const { file, line, message, doc } of report.errors) {
		lines.push([
			true,
			`\n${file}:${line} — ${message}\n  ${path.relative(process.cwd(), path.join(kit, doc))}`,
		]);
	}
	lines.push([
		false,
		report.incomplete ? "Не все файлы удалось разобрать." : `Замечаний: ${report.errors.length}`,
	]);
	return lines;
}

function save(file, content) {
	mkdirSync(path.dirname(file), { recursive: true });
	writeFileSync(file, `${content}\n`);
}

let asJson = process.argv.includes("--json");
let output;
try {
	const { values, positionals } = parseArgs({
		options: {
			json: { type: "boolean" },
			help: { type: "boolean", short: "h" },
			graph: { type: "string" },
			output: { type: "string" },
		},
		allowPositionals: true,
	});
	if (values.help) {
		console.log(help);
	} else {
		asJson = values.json;
		if (positionals.length > 1) throw Error("Укажите один файл или каталог.");
		for (const file of [values.output, values.graph]) {
			if (file === undefined) continue;
			if (
				!file.trim() ||
				/\.[cm]?[jt]sx?$|\.css$|(^|[\\/])(simple-architecture|package)\.json$/i.test(file)
			)
				throw Error("Выберите отдельный файл отчёта, например reports/arch.json.");
		}
		if (values.graph && values.output && path.resolve(values.graph) === path.resolve(values.output))
			throw Error("Для отчёта и графа укажите разные файлы.");
		output = values.output;
		const root = process.cwd();
		const target = path
			.relative(root, positionals[0] ?? root)
			.split(path.sep)
			.join("/");
		const { graph, ...report } = analyze(root, readOptions(root), target, Boolean(values.graph));
		if (graph) save(values.graph, json(graph));
		const lines = asJson ? [[false, json(report)]] : render(report);
		if (output) {
			const dest = output;
			output = undefined;
			save(dest, lines.map(([, text]) => text).join("\n"));
		}
		for (const [error, text] of lines) (error ? console.error : console.log)(text);
		process.exitCode = report.incomplete ? 2 : report.errors.length ? 1 : 0;
	}
} catch (error) {
	const message = error.code?.startsWith("ERR_PARSE_ARGS")
		? `${error.message}\n${help}`
		: error.message;
	const content = asJson ? json({ incomplete: true, error: message }) : message;
	(asJson ? console.log : console.error)(content);
	if (output) {
		try {
			save(output, content);
		} catch (failure) {
			console.error(failure.message);
		}
	}
	process.exitCode = 2;
}
