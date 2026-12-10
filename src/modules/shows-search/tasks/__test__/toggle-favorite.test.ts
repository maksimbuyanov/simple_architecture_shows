import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	ApiError,
	type BackendResult,
	backendClient,
} from "~/libs/backend-client";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { toggleFavorite } from "../toggle-favorite";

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

vi.mock("~/libs/fake-waiter", () => ({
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

describe("toggleFavorite", () => {
	it("добавляет шоу оптимистично", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.addFavorite).mockReturnValue(addition.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(true);

		addition.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "add" });
	});

	it("удаляет шоу оптимистично", async () => {
		favoriteStorage.ids = new Set([1]);
		const deletion = pendingResult<FavoriteMutationResult>();
		vi.mocked(backendClient.deleteFavorite).mockReturnValue(deletion.promise);

		const pending = toggleFavorite(1);

		expect(favoriteStorage.ids.has(1)).toBe(false);

		deletion.resolve({ ok: true, data: null });
		await expect(pending).resolves.toEqual({ ok: true, action: "remove" });
	});

	it("откатывает добавление при ошибке", async () => {
		const addition = pendingResult<FavoriteMutationResult>();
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
		const deletion = pendingResult<FavoriteMutationResult>();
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
