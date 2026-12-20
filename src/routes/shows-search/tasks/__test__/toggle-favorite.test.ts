import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { ApiError, backendClient } from "~/libs/backend-client";
import type { BackendResult } from "~/libs/backend-client/types";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";

import { toggleFavorite } from "../toggle-favorite";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/libs/backend-client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/libs/backend-client")>();

	return {
		...actual,
		backendClient: {
			addFavorite: vi.fn(),
			deleteFavorite: vi.fn(),
		},
	};
});

vi.mock("~/utils/fakeWaiter", () => ({
	fakeWaiter: (promise: Promise<unknown>) => promise,
}));

type FavoriteMutationResult = null;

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
	vi.clearAllMocks();
});

describe("toggleFavorite (оптимистичный режим)", () => {
	it("добавляет шоу сразу и дожидается backend", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1, true);

		expect(favoriteStorage.ids.has(1)).toBe(true);

		addition.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "add" });
		expect(track).toHaveBeenCalledWith("favoriteAdded", { showId: 1 });
	});

	it("удаляет шоу сразу и дожидается backend", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1, true);

		expect(favoriteStorage.ids.has(1)).toBe(false);

		deletion.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "remove" });
		expect(track).toHaveBeenCalledWith("favoriteRemoved", { showId: 1 });
	});

	it("откатывает добавление при ошибке", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1, true);
		addition.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "add",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(false);
		expect(track).not.toHaveBeenCalled();
	});

	it("откатывает удаление при ошибке", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1, true);
		deletion.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "remove",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(true);
	});
});

describe("toggleFavorite (ожидание backend)", () => {
	it("добавляет шоу только после успеха backend", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1, false);

		expect(favoriteStorage.ids.has(1)).toBe(false);

		addition.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "add" });
		expect(favoriteStorage.ids.has(1)).toBe(true);
	});

	it("не меняет состояние при ошибке добавления", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1, false);
		addition.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "add",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(false);
	});

	it("удаляет шоу только после успеха backend", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1, false);

		expect(favoriteStorage.ids.has(1)).toBe(true);

		deletion.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "remove" });
		expect(favoriteStorage.ids.has(1)).toBe(false);
	});

	it("не меняет состояние при ошибке удаления", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1, false);
		deletion.resolve({ ok: false, error: new ApiError("boom") });

		await expect(pending).resolves.toEqual({
			ok: false,
			action: "remove",
			error: new ApiError("boom"),
		});
		expect(favoriteStorage.ids.has(1)).toBe(true);
	});
});
