function isStorageError(error: unknown): boolean {
	return (
		error instanceof DOMException &&
		(error.name === "SecurityError" || error.name === "QuotaExceededError")
	);
}

/** Читает значение; при недоступном localStorage возвращает null. */
export function getStoredItem(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch (error) {
		if (!isStorageError(error)) {
			throw error;
		}
		return null;
	}
}

/** Пишет значение; false — localStorage недоступен или переполнен. */
export function setStoredItem(key: string, value: string): boolean {
	try {
		localStorage.setItem(key, value);
		return true;
	} catch (error) {
		if (!isStorageError(error)) {
			throw error;
		}
		return false;
	}
}

/** Удаляет значение; ошибки хранилища игнорируются. */
export function removeStoredItem(key: string): void {
	try {
		localStorage.removeItem(key);
	} catch (error) {
		if (!isStorageError(error)) {
			throw error;
		}
	}
}
