// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "../contract/entities";

const DB_NAME = "tv-shows-explorer";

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

/** Создаёт БД v1 со старым глобальным favorites (ключ — id шоу) */
function openV1(show: Show): Promise<void> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 1);
		request.onupgradeneeded = () => {
			request.result.createObjectStore("favorites", { keyPath: "id" });
		};
		request.onsuccess = () => {
			const db = request.result;
			const transaction = db.transaction("favorites", "readwrite");
			transaction.objectStore("favorites").put({
				id: show.id,
				show,
				addedAt: 1,
			});
			transaction.oncomplete = () => {
				db.close();
				resolve();
			};
			transaction.onerror = () => reject(transaction.error);
		};
		request.onerror = () => reject(request.error);
	});
}

/** Создаёт БД v2, как её писала прошлая версия приложения: без индекса email */
function openV2(show: Show): Promise<void> {
	return new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, 2);
		request.onupgradeneeded = () => {
			request.result.createObjectStore("favorites", {
				keyPath: ["email", "id"],
			});
		};
		request.onsuccess = () => {
			const db = request.result;
			const transaction = db.transaction("favorites", "readwrite");
			transaction.objectStore("favorites").put({
				email: "a@example.com",
				id: show.id,
				show,
				addedAt: 1,
			});
			transaction.oncomplete = () => {
				db.close();
				resolve();
			};
			transaction.onerror = () => reject(transaction.error);
		};
		request.onerror = () => reject(request.error);
	});
}

beforeEach(async () => {
	vi.resetModules();
	await deleteDatabase();
});

afterEach(async () => {
	const { getDatabase } = await import("./database");
	(await getDatabase()).close();
});

describe("favorites-repository (fake-indexeddb)", () => {
	it("изолирует избранное двух email по составному ключу", async () => {
		const { getAllFavorites, putFavorite } = await import(
			"./favorites-repository"
		);

		await putFavorite("a@example.com", makeShow(1));
		await putFavorite("b@example.com", makeShow(2));

		const a = await getAllFavorites("a@example.com");
		const b = await getAllFavorites("b@example.com");

		expect(a.map((record) => record.id)).toEqual([1]);
		expect(b.map((record) => record.id)).toEqual([2]);
	});

	it(
		"старая v2 без индекса email апгрейдится: чтение не падает",
		async () => {
			await openV2(makeShow(42));

			const { getAllFavorites } = await import("./favorites-repository");

			expect(await getAllFavorites("a@example.com")).toEqual([
				expect.objectContaining({ id: 42 }),
			]);
		},
		10000,
	);

	it(
		"миграция v1 → актуальная схема удаляет глобальное избранное и включает персональный ключ",
		async () => {
			await openV1(makeShow(42));

			const { getAllFavorites, putFavorite } = await import(
				"./favorites-repository"
			);

			expect(await getAllFavorites("a@example.com")).toEqual([]);

			await putFavorite("a@example.com", makeShow(7));
			const fresh = await getAllFavorites("a@example.com");
			expect(fresh.map((record) => record.id)).toEqual([7]);
		},
		10000,
	);
});
