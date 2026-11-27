import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BackendResult } from "~/shared/api/backend-client";
import { backendClient } from "~/shared/api/backend-client";

import { favoriteStorage } from "../storages/favorites";
import { toggleFavorite } from "./toggle-favorite";

vi.mock("~/shared/api/backend-client", () => ({
	backendClient: {
		addFavorite: vi.fn(),
		deleteFavorite: vi.fn(),
	},
}));

vi.mock("~/shared/utils/api", () => ({
	fakeWaiter: (promise: Promise<unknown>) => promise,
}));

type FavoriteCountResult = { favoritesCount: number };

function pendingResult<T>() {
	let resolve!: (value: BackendResult<T>) => void;
	const promise = new Promise<BackendResult<T>>((res) => {
		resolve = res;
	});
	return { promise, resolve };
}

beforeEach(() => {
	favoriteStorage.shows = [];
	favoriteStorage.setIds([]);
	favoriteStorage.count = 0;
	favoriteStorage.deletePending(1);
	favoriteStorage.deletePending(2);
	vi.clearAllMocks();
});

describe("toggleFavorite", () => {
	it("сразу уменьшает счётчик при удалении", async () => {
		favoriteStorage.setIds([1, 2]);
		favoriteStorage.count = 2;
		const deletion = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(false);
		expect(favoriteStorage.count).toBe(1);

		deletion.resolve({ ok: true, data: { favoritesCount: 1 } });
		await expect(pending).resolves.toEqual({ ok: true, action: "remove" });

		expect(favoriteStorage.count).toBe(1);
	});

	it("сразу увеличивает счётчик при добавлении", async () => {
		const addition = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(true);
		expect(favoriteStorage.count).toBe(1);

		addition.resolve({ ok: true, data: { favoritesCount: 1 } });
		await expect(pending).resolves.toEqual({ ok: true, action: "add" });
	});

	it("откатывает счётчик и id при ошибке удаления", async () => {
		favoriteStorage.setIds([1]);
		favoriteStorage.count = 1;
		const deletion = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.count).toBe(0);

		deletion.resolve({ ok: false, error: "boom" });
		await expect(pending).resolves.toEqual({
			ok: false,
			action: "remove",
			error: "boom",
		});

		expect(favoriteStorage.ids.has(1)).toBe(true);
		expect(favoriteStorage.count).toBe(1);
	});

	it("откатывает id при ошибке добавления", async () => {
		favoriteStorage.count = 0;
		const addition = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1);
		addition.resolve({ ok: false, error: "boom" });
		await expect(pending).resolves.toEqual({
			ok: false,
			action: "add",
			error: "boom",
		});

		expect(favoriteStorage.ids.has(1)).toBe(false);
		expect(favoriteStorage.count).toBe(0);
	});
});
