// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { Show } from "~/backend/contract/entities";

import { DB_NAME, DB_VERSION, migrateSchema } from "../database";

const STORE_CACHE = "cache";
const STORE_FAVORITES = "favorites";
const STORE_FLAGS = "flags";
const STORE_SESSIONS = "sessions";
const STORE_EVENTS = "events";
const INDEX_EMAIL = "email";
const INDEX_EVENTS_GROUP_KEY = "groupKey";

function makeShow(id: number): Show {
	return {
		id,
		name: `Show ${id}`,
		genres: ["Drama"],
		summary: null,
		image: null,
		rating: { average: null },
		premiered: null,
		status: "Running",
	};
}

function deleteDatabase(): Promise<void> {
	return new Promise((resolve) => {
		const request = indexedDB.deleteDatabase(DB_NAME);
		request.onsuccess = () => resolve();
		request.onerror = () => resolve();
		request.onblocked = () => resolve();
	});
}

type UpgradeHandler = (
	db: IDBDatabase,
	transaction: IDBTransaction,
	oldVersion: number,
) => void;

let opened: IDBDatabase[] = [];

/** Открывает БД в указанной версии, давая тесту создать «старую» схему */
function openRaw(
	version: number,
	onUpgrade?: UpgradeHandler,
): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, version);
		if (onUpgrade) {
			request.onupgradeneeded = (event) => {
				const transaction = request.transaction;
				if (!transaction) {
					reject(new Error("Upgrade transaction is missing"));
					return;
				}
				onUpgrade(request.result, transaction, event.oldVersion);
			};
		}
		request.onsuccess = () => {
			opened.push(request.result);
			resolve(request.result);
		};
		request.onerror = () => reject(request.error);
	});
}

/** Открывает БД актуальной версии, применяя боевую миграцию */
function openMigrated(version = DB_VERSION): Promise<IDBDatabase> {
	return openRaw(version, (db, transaction, oldVersion) =>
		migrateSchema(db, oldVersion, transaction),
	);
}

function putRecord(db: IDBDatabase, record: unknown): Promise<void> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_FAVORITES, "readwrite");
		transaction.objectStore(STORE_FAVORITES).put(record);
		transaction.oncomplete = () => resolve();
		transaction.onerror = () => reject(transaction.error);
	});
}

function readIdsByEmail(db: IDBDatabase, email: string): Promise<number[]> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_FAVORITES, "readonly");
		const request = transaction
			.objectStore(STORE_FAVORITES)
			.index(INDEX_EMAIL)
			.getAll(IDBKeyRange.only(email));
		request.onsuccess = () =>
			resolve((request.result as { id: number }[]).map((record) => record.id));
		request.onerror = () => reject(request.error);
	});
}

function putToStore(
	db: IDBDatabase,
	storeName: string,
	record: unknown,
): Promise<void> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(storeName, "readwrite");
		transaction.objectStore(storeName).put(record);
		transaction.oncomplete = () => resolve();
		transaction.onerror = () => reject(transaction.error);
	});
}

function readFromStore<T>(
	db: IDBDatabase,
	storeName: string,
	key: IDBValidKey,
): Promise<T | undefined> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(storeName, "readonly");
		const request = transaction.objectStore(storeName).get(key);
		request.onsuccess = () => resolve(request.result as T | undefined);
		request.onerror = () => reject(request.error);
	});
}

beforeEach(async () => {
	await deleteDatabase();
});

afterEach(() => {
	for (const db of opened) {
		db.close();
	}
	opened = [];
});

describe("database — миграция схемы", () => {
	it("v1 → актуальная: пересоздаёт глобальное favorites с индексом email", async () => {
		const v1 = await openRaw(1, (db) => {
			db.createObjectStore(STORE_FAVORITES, { keyPath: "id" });
		});
		await putRecord(v1, { id: 42, show: makeShow(42), addedAt: 1 });
		v1.close();

		const db = await openMigrated();
		const store = db
			.transaction(STORE_FAVORITES, "readonly")
			.objectStore(STORE_FAVORITES);

		expect(() => store.index(INDEX_EMAIL)).not.toThrow();
		expect(store.keyPath).toEqual(["email", "id"]);
		expect(await readIdsByEmail(db, "a@example.com")).toEqual([]);
	});

	it("v2 без индекса email → актуальная: добавляет индекс и сбрасывает TVmaze-избранное", async () => {
		const v2 = await openRaw(2, (db) => {
			db.createObjectStore(STORE_FAVORITES, { keyPath: ["email", "id"] });
		});
		await putRecord(v2, {
			email: "a@example.com",
			id: 1,
			show: makeShow(1),
			addedAt: 1,
		});
		v2.close();

		const db = await openMigrated();
		const store = db
			.transaction(STORE_FAVORITES, "readonly")
			.objectStore(STORE_FAVORITES);

		expect(() => store.index(INDEX_EMAIL)).not.toThrow();
		expect(await readIdsByEmail(db, "a@example.com")).toEqual([]);
	});

	it("v2 с индексом email → актуальная: не дублирует индекс и сбрасывает избранное", async () => {
		const v2 = await openRaw(2, (db) => {
			const store = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			store.createIndex(INDEX_EMAIL, "email");
		});
		await putRecord(v2, {
			email: "a@example.com",
			id: 7,
			show: makeShow(7),
			addedAt: 1,
		});
		v2.close();

		const db = await openMigrated();

		expect(await readIdsByEmail(db, "a@example.com")).toEqual([]);
	});

	it("v3 → актуальная: добавляет flags и сбрасывает TVmaze-избранное", async () => {
		const v3 = await openRaw(3, (db) => {
			db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			const store = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			store.createIndex(INDEX_EMAIL, "email");
		});
		await putRecord(v3, {
			email: "a@example.com",
			id: 5,
			show: makeShow(5),
			addedAt: 1,
		});
		v3.close();

		const db = await openMigrated();

		expect(db.objectStoreNames.contains(STORE_FLAGS)).toBe(true);
		expect(await readIdsByEmail(db, "a@example.com")).toEqual([]);
	});

	it("v4 → актуальная: сбрасывает избранное, сохраняя cache и flags", async () => {
		const v4 = await openRaw(4, (db) => {
			db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			const favorites = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			favorites.createIndex(INDEX_EMAIL, "email");
			db.createObjectStore(STORE_FLAGS, { keyPath: "name" });
		});
		await putRecord(v4, {
			email: "a@example.com",
			id: 42,
			show: makeShow(42),
			addedAt: 1,
		});
		await putToStore(v4, STORE_CACHE, {
			key: "tmdb:discover:1",
			payload: [],
			timestamp: 1,
		});
		await putToStore(v4, STORE_FLAGS, {
			name: "shows.cardStyle",
			values: { authenticated: "poster", guest: "classic" },
		});
		v4.close();

		const db = await openMigrated();

		expect(await readIdsByEmail(db, "a@example.com")).toEqual([]);
		expect(db.objectStoreNames.contains(STORE_SESSIONS)).toBe(true);
		expect(
			await readFromStore(db, STORE_CACHE, "tmdb:discover:1"),
		).toMatchObject({ key: "tmdb:discover:1" });
		expect(
			await readFromStore(db, STORE_FLAGS, "shows.cardStyle"),
		).toMatchObject({ name: "shows.cardStyle" });
	});

	it("v5 → актуальная: добавляет sessions и сохраняет избранное, cache и flags", async () => {
		const v5 = await openRaw(5, (db) => {
			db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			const favorites = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			favorites.createIndex(INDEX_EMAIL, "email");
			db.createObjectStore(STORE_FLAGS, { keyPath: "name" });
		});
		await putRecord(v5, {
			email: "a@example.com",
			id: 42,
			show: makeShow(42),
			addedAt: 1,
		});
		v5.close();

		const db = await openMigrated();

		expect(db.objectStoreNames.contains(STORE_SESSIONS)).toBe(true);
		expect(await readIdsByEmail(db, "a@example.com")).toEqual([42]);
	});

	it("свежая БД: создаёт cache, favorites с индексом email, flags, sessions и events", async () => {
		const db = await openMigrated();

		expect(db.objectStoreNames.contains(STORE_CACHE)).toBe(true);
		expect(db.objectStoreNames.contains(STORE_FAVORITES)).toBe(true);
		expect(db.objectStoreNames.contains(STORE_FLAGS)).toBe(true);
		expect(db.objectStoreNames.contains(STORE_SESSIONS)).toBe(true);
		expect(db.objectStoreNames.contains(STORE_EVENTS)).toBe(true);
		const store = db
			.transaction(STORE_FAVORITES, "readonly")
			.objectStore(STORE_FAVORITES);
		expect(store.keyPath).toEqual(["email", "id"]);
		expect(() => store.index(INDEX_EMAIL)).not.toThrow();
		const events = db
			.transaction(STORE_EVENTS, "readonly")
			.objectStore(STORE_EVENTS);
		expect(events.keyPath).toBe("id");
		expect(() => events.index(INDEX_EVENTS_GROUP_KEY)).not.toThrow();
	});

	it("v6 → актуальная: добавляет events и сохраняет sessions", async () => {
		const v6 = await openRaw(6, (db) => {
			db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			const favorites = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			favorites.createIndex(INDEX_EMAIL, "email");
			db.createObjectStore(STORE_FLAGS, { keyPath: "name" });
			db.createObjectStore(STORE_SESSIONS, { keyPath: "key" });
		});
		v6.close();

		const db = await openMigrated();

		expect(db.objectStoreNames.contains(STORE_EVENTS)).toBe(true);
		expect(db.objectStoreNames.contains(STORE_SESSIONS)).toBe(true);
	});

	it("v7 → актуальная: переименовывает anonymousId в browserId у событий", async () => {
		const v7 = await openRaw(7, (db) => {
			db.createObjectStore(STORE_CACHE, { keyPath: "key" });
			const favorites = db.createObjectStore(STORE_FAVORITES, {
				keyPath: ["email", "id"],
			});
			favorites.createIndex(INDEX_EMAIL, "email");
			db.createObjectStore(STORE_FLAGS, { keyPath: "name" });
			db.createObjectStore(STORE_SESSIONS, { keyPath: "key" });
			const events = db.createObjectStore(STORE_EVENTS, {
				keyPath: "id",
			});
			events.createIndex(INDEX_EVENTS_GROUP_KEY, "groupKey");
		});
		await putToStore(v7, STORE_EVENTS, {
			id: "e1",
			userId: null,
			anonymousId: "browser-old",
			tabId: "tab-1",
			tabVersion: 1,
			occurredAt: 1000,
			action: "pageView",
			groupKey: "anonymous:browser-old",
		});
		v7.close();

		const db = await openMigrated();
		const record = await readFromStore<Record<string, unknown>>(
			db,
			STORE_EVENTS,
			"e1",
		);

		expect(record?.browserId).toBe("browser-old");
		expect(record && "anonymousId" in record).toBe(false);
	});
});
