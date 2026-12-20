/** Короткое человекочитаемое сообщение об ошибке */
export function describeError(error: unknown): string {
	if (error instanceof Error) {
		return error.message || error.name;
	}
	if (typeof error === "string") {
		return error;
	}
	try {
		const serialized = JSON.stringify(error);
		return serialized ?? String(error);
	} catch {
		return String(error);
	}
}
