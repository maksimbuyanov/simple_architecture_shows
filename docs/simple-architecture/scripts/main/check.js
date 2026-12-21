export const match = (item) => item.kind === "main";

export function check(item, _ctx, issue) {
	if (!item.failure && !item.refs.some((ref) => ref.path === "app" && !ref.typeOnly))
		issue(item.file, "Подключите App через публичный вход ./app.");
	for (const { to, line, spec } of item.refs)
		if (to && !["app", "libs"].includes(to.kind))
			issue(
				item.file,
				`Перенесите работу с «${spec}» в логику приложения. В main оставьте запуск app и настройку библиотек.`,
				line,
			);
}

export function finish({ files }, issue) {
	const entries = [...files.values()].filter(match);
	for (const item of entries.slice(1))
		issue(item.file, `Оставьте один файл запуска. Уже найден ${entries[0].file}.`);
}
