export const match = (item) => item.kind === "app";
export function check(item, _ctx, issue) {
	for (const { to, line } of item.refs) {
		if (!to) continue;
		if (to.kind === "main" || to.role === "tasks" || to.role === "storages")
			issue(
				item.file,
				"В app собирайте провайдеры и маршруты. Действия и состояние подключайте из логики.",
				line,
			);
	}
}
export function finish({ files }, issue) {
	for (const item of files.values()) {
		if (["main", "app"].includes(item.kind)) continue;
		for (const { to, line } of item.refs)
			if (["main", "app"].includes(to?.kind))
				issue(item.file, "Вынесите общую зависимость из слоя запуска и композиции.", line);
	}
}
