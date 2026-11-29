// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { Show } from "../contract/entities";
import { DB_NAME, migrateSchema } from "./database";

const STORE_FAVORITES = "favorites";
const INDEX_EMAIL = "email";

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

let openedDb: IDBDatabase | null = null;

function deleteDatabase(): Promise<void> {
	return new Promise((resolve) => {
		const request = indexedDB.deleteDatabase(DB_NAME);
		request.onsuccess = () => resolve();
		request.onerror = () => resolve();
		request.onblocked = () => resolve();
	});
}

function openMigrated(oldVersion: number): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 2);
		request.onupgradeneeded = () => {
			const db = request.result;
			if (oldVersion < 2) {
				db.createObjectStore(STORE_FAVORITES, { keyPath: "id" });
			} else {
				const store = db.createObjectStore(STORE_FAVORITES, {
					keyPath: ["email", "id"],
				});
				store.createIndex(INDEX_EMAIL, "email");
				store.put({
					email: "a@example.com",
					id: 1,
					show: makeShow(1),
					addedAt: 1,
				});
			}
			migrateSchema(db, oldVersion);
		};
		request.onsuccess = () => {
			openedDb = request.result;
			resolve(request.result);
		};
		request.onerror = () => reject(request.error);
	});
}

function readIds(db: IDBDatabase, email: string): Promise<number[]> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE_FAVORITES, "readonly");
		const request = transaction
			.objectStore(STORE_FAVORITES)
			.index(INDEX_EMAIL)
			.getAll(IDBKeyRange.only(email));
		request.onsuccess = () =>
			resolve(
				(request.result as { id: number }[]).map((record) => record.id),
			);
		request.onerror = () => reject(request.error);
	});
}

beforeEach(async () => {
	await deleteDatabase();
});

afterEach(() => {
	openedDb?.close();
	openedDb = null;
});

describe("database — миграция схемы", () => {
	it("при oldVersion < 2 пересоздаёт favorites с индексом email", async () => {
		const db = await openMigrated(1);

		const store = db
			.transaction(STORE_FAVORITES, "readonly")
			.objectStore(STORE_FAVORITES);

		expect(() => store.index(INDEX_EMAIL)).not.toThrow();
		expect(store.keyPath).toEqual(["email", "id"]);
	});

	it("при oldVersion >= 2 не удаляет существующее favorites", async () => {
		const db = await openMigrated(2);

		expect(await readIds(db, "a@example.com")).toEqual([1]);
	});
});
