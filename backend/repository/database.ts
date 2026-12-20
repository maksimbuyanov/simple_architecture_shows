/**
 * IndexedDB — «база данных» локального backend.
 * Схема спроектирована как будущие таблицы серверной БД:
 *   cache      — ключ запроса → данные + метка времени;
 *   favorites  — (email, id шоу) → данные шоу + дата добавления;
 *   flags      — имя флага → значения по аудиториям;
 *   sessions   — текущая серверная сессия;
 *   events     — аналитические события (id события, groupKey, occurredAt…).
 * Доступ к хранилищу — только через репозитории этого слоя.
 */

export const DB_NAME = "tv-shows-explorer";
export const DB_VERSION = 8;

export const STORE_CACHE = "cache";
export const STORE_FAVORITES = "favorites";
export const STORE_FLAGS = "flags";
export const STORE_SESSIONS = "sessions";
export const STORE_EVENTS = "events";
export const INDEX_FAVORITES_EMAIL = "email";
export const INDEX_EVENTS_GROUP_KEY = "groupKey";

let databasePromise: Promise<IDBDatabase> | null = null;

export function getDatabase(): Promise<IDBDatabase> {
	if (!databasePromise) {
		databasePromise = openDatabase().catch((error) => {
			databasePromise = null;
			throw error;
		});
	}
	return databasePromise;
}

/**
 * Миграция схемы:
 * - v1 → v2: избранное было глобальным (ключ — id шоу), пересоздаём его
 *   с ключом (email, id) и индексом по email;
 * - v2 → v3: в первой v2 не было индекса по email — добавляем его,
 *   сохраняя уже персональные записи;
 * - v3 → v4: добавляем таблицу flags для значений по аудиториям;
 * - v4 → v5: сбрасываем избранное — id TVmaze и TMDB несовместимы,
 *   старые записи могли бы «прилипнуть» к чужим шоу с тем же id;
 * - v5 → v6: добавляем таблицу sessions, чтобы сессия переживала
 *   перезапуск Service Worker;
 * - v6 → v7: добавляем таблицу events для аналитики (индекс по groupKey);
 * - v7 → v8: в сохранённых событиях переименовываем anonymousId → browserId.
 */
export function migrateSchema(
	db: IDBDatabase,
	oldVersion: number,
	transaction: IDBTransaction,
): void {
	if (!db.objectStoreNames.contains(STORE_CACHE)) {
		db.createObjectStore(STORE_CACHE, { keyPath: "key" });
	}

	if (oldVersion < 2) {
		if (db.objectStoreNames.contains(STORE_FAVORITES)) {
			db.deleteObjectStore(STORE_FAVORITES);
		}
		const store = db.createObjectStore(STORE_FAVORITES, {
			keyPath: ["email", "id"],
		});
		store.createIndex(INDEX_FAVORITES_EMAIL, "email");
	} else if (oldVersion < 3) {
		ensureFavoritesEmailIndex(db, transaction);
	}

	ensureFlagsStore(db);
	ensureSessionsStore(db);
	ensureEventsStore(db);

	if (oldVersion >= 7 && oldVersion < 8) {
		migrateEventsBrowserId(transaction);
	}

	// При апгрейде с v1 favorites уже пересоздан пустым — чистим только с v2+
	if (oldVersion >= 2 && oldVersion < 5) {
		transaction.objectStore(STORE_FAVORITES).clear();
	}
}

/** Таблица flags: имя флага → значения по аудиториям */
function ensureFlagsStore(db: IDBDatabase): void {
	if (!db.objectStoreNames.contains(STORE_FLAGS)) {
		db.createObjectStore(STORE_FLAGS, { keyPath: "name" });
	}
}

/** Таблица sessions: текущая сессия backend */
function ensureSessionsStore(db: IDBDatabase): void {
	if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
		db.createObjectStore(STORE_SESSIONS, { keyPath: "key" });
	}
}

/** Таблица events: аналитические события, индекс по groupKey */
function ensureEventsStore(db: IDBDatabase): void {
	if (db.objectStoreNames.contains(STORE_EVENTS)) {
		return;
	}
	const store = db.createObjectStore(STORE_EVENTS, { keyPath: "id" });
	store.createIndex(INDEX_EVENTS_GROUP_KEY, "groupKey");
}

/** v7 → v8: переименовать поле anonymousId в уже сохранённых событиях */
function migrateEventsBrowserId(transaction: IDBTransaction): void {
	const store = transaction.objectStore(STORE_EVENTS);
	const request = store.openCursor();
	request.onsuccess = () => {
		const cursor = request.result;
		if (!cursor) {
			return;
		}
		const record = cursor.value as Record<string, unknown>;
		if ("anonymousId" in record) {
			const { anonymousId, ...rest } = record;
			cursor.update({ ...rest, browserId: anonymousId });
		}
		cursor.continue();
	};
}

/** Индекс по email для персонального избранного; создаётся один раз */
function ensureFavoritesEmailIndex(
	db: IDBDatabase,
	transaction: IDBTransaction,
): void {
	if (!db.objectStoreNames.contains(STORE_FAVORITES)) {
		const store = db.createObjectStore(STORE_FAVORITES, {
			keyPath: ["email", "id"],
		});
		store.createIndex(INDEX_FAVORITES_EMAIL, "email");
		return;
	}

	const store = transaction.objectStore(STORE_FAVORITES);
	if (!store.indexNames.contains(INDEX_FAVORITES_EMAIL)) {
		store.createIndex(INDEX_FAVORITES_EMAIL, "email");
	}
}

function openDatabase(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onupgradeneeded = (event) => {
			const transaction = request.transaction;
			if (!transaction) {
				return;
			}
			migrateSchema(request.result, event.oldVersion, transaction);
		};
		request.onblocked = () => {
			console.warn(`IndexedDB "${DB_NAME}" upgrade blocked by another tab`);
		};
		request.onsuccess = () => {
			const db = request.result;
			db.onversionchange = () => {
				db.close();
				databasePromise = null;
			};
			resolve(db);
		};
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
