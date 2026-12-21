export const match = (item) => item.role === "utils";
export function check(item, _ctx, issue) {
	if (/^utils\./.test(item.name)) issue(item.file, "Назовите утилиту по её назначению.");
	if (item.owner && !item.privateLogic) return;
	for (const { to, typeOnly, line } of item.refs) {
		if (
			to &&
			!typeOnly &&
			!["utils", "libs"].includes(to.role) &&
			!/^(types|constants|defaults)\./.test(to.name)
		)
			issue(
				item.file,
				"Передайте данные аргументом. Утилите доступны другие утилиты, типы, константы и libs.",
				line,
			);
	}
}
