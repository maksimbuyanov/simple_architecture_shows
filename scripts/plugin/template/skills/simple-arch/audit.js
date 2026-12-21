import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { groupRules, readRules } from "./scripts/architecture/agent-rules.js";
import { relativePath } from "./scripts/architecture/lib/common.js";
import { analyzeLevels } from "./scripts/architecture/rules/level/level.js";
import { printReport } from "./scripts/architecture/rules/level/report.js";

const home = fileURLToPath(new URL(".", import.meta.url));
async function run([mode, repo, ...args]) {
	if (!repo || !["level", "all", "rules"].includes(mode))
		throw Error("audit.js level|all|rules <repo> [paths]");
	const root = path.resolve(repo);
	if (!statSync(path.join(root, "src")).isDirectory())
		throw Error("Ожидается корень приложения с src/.");
	if (mode === "rules") {
		if (!args.length) throw Error("Укажите пути к файлам.");
		const paths = args.map((file) =>
			relativePath(root, path.resolve(root, file)),
		);
		for (const [rule, files] of groupRules(readRules(home), paths)) {
			console.log(
				files.join("\n"),
				rule?.ids.join(", ") ?? "",
				rule?.body ?? "Нет правил.",
			);
		}
		return;
	}
	if (mode === "all") {
		if (args.some((arg) => !arg.startsWith("--skip-rule=")))
			throw Error("all <repo> [--skip-rule=<name> ...]");
		process.chdir(root);
		process.argv = [...process.argv.slice(0, 2), ...args];
		await import("./scripts/architecture/check.js");
		return;
	}
	const json = args.includes("--json");
	const paths = args.filter((arg) => arg !== "--json");
	if (paths.length > 1 || paths[0]?.startsWith("-"))
		throw Error("level <repo> [src/routes/...] [--json]");
	const result = analyzeLevels(root, paths[0]);
	if (!result.components)
		throw Error("В src/routes нет компонентов с index.tsx.");
	if (json) console.log(JSON.stringify({ root, ...result }, null, 2));
	else {
		console.log(
			`Проект ${root}. Компонентов: ${result.components}. Файлов: ${result.files}.`,
		);
		printReport(result.errors);
	}
	if (result.incomplete) process.exitCode = 2;
	else if (result.errors.length) process.exitCode = 1;
}
run(process.argv.slice(2)).catch((error) => {
	console.error(error.message);
	process.exitCode = 2;
});
