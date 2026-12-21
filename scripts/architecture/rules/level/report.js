export function groupDiagnostics(errors) {
	const groups = new Map();
	for (const { rule, file, line, message } of errors) {
		const reason = message
			.replace(/«[^»]+»|"[^"]+"/g, "…")
			.replace(/^(Обработчик|Логика компонента) \S+ /, "$1 … ");
		const key = `[${rule}] ${reason}`;
		if (!groups.has(key)) groups.set(key, new Set());
		groups
			.get(key)
			.add(`${file}:${line}${reason === message ? "" : ` ${message}`}`);
	}
	return groups;
}

export function printReport(errors) {
	const groups = groupDiagnostics(errors);
	let count = 0;
	for (const key of [...groups.keys()].sort()) {
		const items = groups.get(key);
		count += items.size;
		console.error(`${key} (${items.size})`);
		for (const item of [...items].sort()) console.error(`  ${item}`);
	}
	console.log(`Нарушений: ${count}. Групп: ${groups.size}.`);
}
