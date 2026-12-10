/** Преобразование значения в строку хранилища и обратно */
export type StorageCodec<T> = {
	encode: (value: T) => string;
	decode: (raw: string) => T;
};

/** Кодек по умолчанию: значение уже строка, преобразование не нужно */
export const stringCodec: StorageCodec<string> = {
	encode: (value) => value,
	decode: (raw) => raw,
};

/** Кодек для произвольного типа через JSON */
export const jsonCodec: StorageCodec<unknown> = {
	encode: (value) => JSON.stringify(value),
	decode: (raw) => JSON.parse(raw),
};

function isStorageError(error: unknown): boolean {
	return (
		error instanceof DOMException &&
		(error.name === "SecurityError" || error.name === "QuotaExceededError")
	);
}

/**
 * Безопасная обёртка над localStorage, привязанная к одному ключу.
 * Ошибки доступа к хранилищу не пробрасываются: чтение возвращает null,
 * запись — false. Для нестроковых типов передаётся свой кодек (например, jsonCodec).
 */
export class LocalStorageStore<T = string> {
	private readonly key: string;
	private readonly codec: StorageCodec<T>;

	constructor(
		key: string,
		codec: StorageCodec<T> = stringCodec as unknown as StorageCodec<T>,
	) {
		this.key = key;
		this.codec = codec;
	}

	/** Читает значение; null — не сохранено или хранилище недоступно. */
	get(): T | null {
		try {
			const raw = localStorage.getItem(this.key);
			return raw === null ? null : this.codec.decode(raw);
		} catch (error) {
			if (!isStorageError(error)) {
				throw error;
			}
			return null;
		}
	}

	/** Пишет значение; false — хранилище недоступно или переполнено. */
	set(value: T): boolean {
		try {
			localStorage.setItem(this.key, this.codec.encode(value));
			return true;
		} catch (error) {
			if (!isStorageError(error)) {
				throw error;
			}
			return false;
		}
	}

	/** Удаляет значение; ошибки хранилища игнорируются. */
	remove(): void {
		try {
			localStorage.removeItem(this.key);
		} catch (error) {
			if (!isStorageError(error)) {
				throw error;
			}
		}
	}
}
