/** Значение поля datetime-local → epoch ms; пустая строка → null */
export function parseDateTimeLocal(value: string): number | null {
	if (value.length === 0) {
		return null;
	}
	const time = new Date(value).getTime();
	return Number.isFinite(time) ? time : null;
}
