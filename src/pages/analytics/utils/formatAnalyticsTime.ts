/** Время события в человеческом виде, в локальном часовом поясе */
export function formatAnalyticsTime(timestamp: number): string {
	return new Date(timestamp).toLocaleString("ru-RU");
}
