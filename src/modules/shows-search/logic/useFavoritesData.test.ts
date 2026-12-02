// @vitest-environment jsdom

import { notifications } from "@mantine/notifications";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/shared/api/errors";
import { userStorage } from "~/storages/user";

import { favoriteStorage } from "../storages/favorites";
import { makeShow } from "./test-fixtures";
import { getAllFavorite } from "./tasks/get-all-favorite";
import { useFavoritesData } from "./useFavoritesData";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));
vi.mock("./tasks/get-all-favorite", () => ({ getAllFavorite: vi.fn() }));

const mockedGetAllFavorite = vi.mocked(getAllFavorite);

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
			expect(notifications.show).toHaveBeenCalledWith({
				color: "red",
				title: "Не удалось загрузить список «Избранное»",
				message: "boom",
			}),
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
