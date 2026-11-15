/**
 * IndexedDB — «база данных» локального backend.
 * Схема спроектирована как будущие таблицы серверной БД:
 *   cache      — ключ запроса → данные + метка времени;
 *   favorites  — id шоу → данные шоу + дата добавления.
 * Доступ к хранилищу — только через репозитории этого слоя.
 */

export const DB_NAME = "tv-shows-explorer";
export const DB_VERSION = 1;

export const STORE_CACHE = "cache";
export const STORE_FAVORITES = "favorites";

let databasePromise: Promise<IDBDatabase> | null = null;

export function getDatabase(): Promise<IDBDatabase> {
	if (!databasePromise) {
		databasePromise = openDatabase();
	}
	return databasePromise;
}

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(STORE_CACHE)) {
				db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			}
			if (!db.objectStoreNames.contains(STORE_FAVORITES)) {
				db.createObjectStore(STORE_FAVORITES, { keyPath: "id" });
			}
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () =>
			reject(request.error ?? new Error("Failed to open IndexedDB"));
	});
}

/** Обёртка: один запрос к object store в виде Promise */
export async function withStore<T>(
	storeName: string,
	mode: IDBTransactionMode,
	action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
	const db = await getDatabase();
	return new Promise<T>((resolve, reject) => {
		const transaction = db.transaction(storeName, mode);
		const request = action(transaction.objectStore(storeName));
		request.onsuccess = () => resolve(request.result);
		request.onerror = () =>
			reject(request.error ?? new Error("IndexedDB request failed"));
	});
}
