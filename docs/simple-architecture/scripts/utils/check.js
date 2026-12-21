import { branchHook } from "../access/check.js";
import { checkEffects } from "../engine/effects.js";
import { checkFunctionName, declaredFunctions, hook } from "../engine/names.js";
export const match = (item) => item.role === "utils";
export function check(item, { config }, issue) {
	checkEffects(item, issue);
	checkFunctionName(item, config, issue);
	if (/^utils\./.test(item.name)) issue(item.file, "Назовите утилиту по её назначению.");
	if (branchHook(item)) return;
	if (declaredFunctions(item.body).some(([name]) => hook(name)))
		issue(item.file, "Разместите общий hook в src/logic или utils рядом с View.");
	for (const { to, typeOnly, line } of item.refs) {
		if (to && !typeOnly && !["utils", "libs", "features"].includes(to.role))
			issue(
				item.file,
				"Передайте данные аргументом. Утилите доступны другие утилиты, типы, константы и libs.",
				line,
			);
	}
}

export function finish({ files, incomplete, config }, issue) {
	if (incomplete) return;
	const consumers = new Map();
	for (const item of files.values()) {
		for (const { target, typeOnly } of item.refs) {
			if (typeOnly || target?.role !== "utils" || !target.privateLogic) continue;
			const id = target.functionDir ?? target.file;
			if (id === (item.functionDir ?? item.file)) continue;
			if (!consumers.has(id)) consumers.set(id, new Set());
			consumers.get(id).add(item.role === "tasks" ? (item.functionDir ?? item.file) : null);
		}
	}
	for (const [file, users] of consumers) {
		const [task] = users;
		if (users.size === 1 && task)
			issue(
				files.has(file) ? file : `${file}/${config.entry}`,
				`Единственный потребитель — ${task}. Перенесите утилиту в папку этой task.`,
			);
	}
}
