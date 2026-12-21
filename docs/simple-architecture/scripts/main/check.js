export const match = (item) => item.kind === "main";
export function check(item, _ctx, issue) {
	for (const { to, line } of item.refs)
		if (to && !["app", "libs"].includes(to.kind))
			issue(item.file, "Передайте сборку экранов, фич и состояния в app/.", line);
}
export function finish({ config, files }, issue) {
	const entries = config.main.filter((file) => files.has(file));
	for (const file of entries.slice(1))
		issue(file, `Оставьте одну точку запуска. Уже найден ${entries[0]}.`);
}
