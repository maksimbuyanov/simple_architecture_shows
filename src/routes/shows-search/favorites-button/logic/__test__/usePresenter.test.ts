// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { showError } from "~/libs/notifications";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { userStorage } from "~/features/session";

import type { LoadFavoritesListResult } from "../tasks/load-favorites-list";
import { loadFavoritesList } from "../tasks/load-favorites-list";
import { usePresenter } from "../usePresenter";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("../tasks/load-favorites-list", () => ({
	loadFavoritesList: vi.fn(),
}));

const mockedLoadFavoritesList = vi.mocked(loadFavoritesList);

beforeEach(() => {
	vi.clearAllMocks();
	favoriteStorage.ids = new Set([]);
	userStorage.user = { email: "user@example.com" };
});

describe("favorites button presenter", () => {
	it("держит загрузку на время запроса и выключает её после ответа", async () => {
		let resolveList!: (value: LoadFavoritesListResult) => void;
		mockedLoadFavoritesList.mockReturnValue(
			new Promise((resolve) => {
				resolveList = resolve;
			}),
		);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.opened).toBe(false);
		expect(result.current.loading).toBe(false);

		act(() => result.current.onOpen());

		expect(result.current.opened).toBe(true);
		expect(result.current.loading).toBe(true);

		await act(async () => {
			resolveList({ ok: true });
		});

		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(result.current.opened).toBe(true);
	});

	it("показывает тост, если список не загрузился", async () => {
		mockedLoadFavoritesList.mockResolvedValue({
			ok: false,
			error: new ApiError("boom"),
		});

		const { result } = renderHook(() => usePresenter());
		await act(async () => {
			result.current.onOpen();
		});

		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(showError).toHaveBeenCalledWith(
			"Не удалось загрузить список «Избранное»",
			"boom",
		);
	});

	it("гость не открывает drawer, а видит ссылку на вход", () => {
		userStorage.user = null;

		const { result } = renderHook(() => usePresenter());

		expect(result.current.canManageFavorites).toBe(false);
		expect(result.current.label).toBe("Избранное");

		act(() => result.current.onOpen());

		expect(result.current.opened).toBe(false);
		expect(mockedLoadFavoritesList).not.toHaveBeenCalled();
	});

	it("показывает счётчик из хранилища", () => {
		favoriteStorage.ids = new Set([1, 2, 3]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.label).toBe("Избранное · 3");
	});
});
