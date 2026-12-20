// @vitest-environment jsdom

import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { showError } from "~/libs/notifications";
import { makeShow } from "~/routes/shows-search/__test__/test-fixtures";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { loadFavoriteIds } from "~/routes/shows-search/tasks/load-favorite-ids";
import { userStorage } from "~/features/session";

import { useFavoritesData } from "../useFavoritesData";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("~/routes/shows-search/tasks/load-favorite-ids", () => ({
	loadFavoriteIds: vi.fn(),
}));

const mockedGetAllFavorite = vi.mocked(loadFavoriteIds);

const setFavoriteSnapshot = () => {
	favoriteStorage.ids = new Set([1]);
	favoriteStorage.shows = [makeShow(1)];
};

beforeEach(() => {
	vi.clearAllMocks();
	userStorage.user = { email: "user@example.com" };
	favoriteStorage.ids = new Set();
	favoriteStorage.shows = [];
	mockedGetAllFavorite.mockResolvedValue({ ok: true });
});

afterEach(() => {
	cleanup();
});

describe("useFavoritesData", () => {
	it("загружает избранное пользователя", async () => {
		renderHook(() => useFavoritesData());

		await waitFor(() => expect(mockedGetAllFavorite).toHaveBeenCalled());
	});

	it("показывает тост, если избранное не загрузилось", async () => {
		mockedGetAllFavorite.mockResolvedValue({
			ok: false,
			error: new ApiError("boom"),
		});

		renderHook(() => useFavoritesData());

		await waitFor(() =>
			expect(showError).toHaveBeenCalledWith(
				"Не удалось загрузить список «Избранное»",
				"boom",
			),
		);
	});

	it("гость: не грузит избранное и очищает снимок", () => {
		userStorage.user = null;
		setFavoriteSnapshot();

		renderHook(() => useFavoritesData());

		expect(mockedGetAllFavorite).not.toHaveBeenCalled();
		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.shows).toEqual([]);
	});

	it("очищает снимок, когда пользователь покидает страницу", () => {
		setFavoriteSnapshot();
		const { unmount } = renderHook(() => useFavoritesData());

		unmount();

		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.shows).toEqual([]);
	});
});
