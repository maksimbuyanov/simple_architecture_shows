import { beforeEach, describe, expect, it, vi } from "vitest";

import type { BackendResult } from "~/shared/api/backend-client";
import { backendClient } from "~/shared/api/backend-client";
import { ApiError } from "~/shared/api/errors";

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
	favoriteStorage.ids = new Set();
	favoriteStorage.pendingIds = new Set();
	vi.clearAllMocks();
});

describe("toggleFavorite", () => {
	it("добавляет шоу оптимистично и снимает pending после ответа", async () => {
		const addition = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(true);
		expect(favoriteStorage.pendingIds.has(1)).toBe(true);

		addition.resolve({ ok: true, data: { favoritesCount: 1 } });
		await expect(pending).resolves.toEqual({ ok: true, action: "add" });

		expect(favoriteStorage.pendingIds.has(1)).toBe(false);
	});

	it("удаляет шоу оптимистично и снимает pending после ответа", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(false);
		expect(favoriteStorage.pendingIds.has(1)).toBe(true);

		deletion.resolve({ ok: true, data: { favoritesCount: 0 } });
		await expect(pending).resolves.toEqual({ ok: true, action: "remove" });

		expect(favoriteStorage.pendingIds.has(1)).toBe(false);
	});

	it("откатывает добавление при ошибке", async () => {
		const addition = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1);
		addition.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "add",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(false);
	});

	it("откатывает удаление при ошибке", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteCountResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1);
		deletion.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "remove",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(true);
	});
});
