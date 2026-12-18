/** Свободные данные события в одну читаемую строку */
export function formatEventData(
	data: Record<string, unknown> | undefined,
): string {
	if (!data) {
		return "";
	}
	const entries = Object.entries(data);
	if (entries.length === 0) {
		return "";
	}
	return entries
		.map(([key, value]) => {
			const text =
				typeof value === "object" && value !== null
					? JSON.stringify(value)
					: String(value);
			return `${key}: ${text}`;
		})
		.join(" · ");
}
