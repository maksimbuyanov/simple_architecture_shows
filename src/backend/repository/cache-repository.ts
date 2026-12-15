import { STORE_CACHE, withStore } from "./database";

/**
 * Репозиторий кеша ответов внешнего провайдера каталога.
 * Запись свежая, если с момента сохранения прошло меньше CACHE_TTL_MS.
 */

export const CACHE_TTL_MS = 5 * 60 * 1000;

export interface CacheRecord<T> {
	key: string;
	payload: T;
	timestamp: number;
}

export async function getFreshPayload<T>(
	key: string,
	now: number = Date.now(),
): Promise<T | null> {
	const record = (await withStore(STORE_CACHE, "readonly", (store) =>
		store.get(key),
	)) as CacheRecord<T> | undefined;

	if (!record || now - record.timestamp > CACHE_TTL_MS) {
		return null;
	}
	return record.payload;
}

export async function setPayload<T>(key: string, payload: T): Promise<void> {
	const record: CacheRecord<T> = {
		key,
		payload,
		timestamp: Date.now(),
	};
	await withStore(STORE_CACHE, "readwrite", (store) => store.put(record));
}

/** Чтение без учёта TTL — для служебных операций вроде записи в избранное */
export async function getPayload<T>(key: string): Promise<T | null> {
	const record = (await withStore(STORE_CACHE, "readonly", (store) =>
		store.get(key),
	)) as CacheRecord<T> | undefined;
	return record?.payload ?? null;
}
