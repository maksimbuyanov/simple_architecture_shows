// @vitest-environment jsdom

import { notifications } from "@mantine/notifications";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { authStorage } from "~/modules/auth/storages/session";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { ApiError } from "~/shared/api/errors";

import type { GetFavoritesListResult } from "./tasks/get-favorites-list";
import { getFavoritesList } from "./tasks/get-favorites-list";
import { usePresenter } from "./usePresenter";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));
vi.mock("./tasks/get-favorites-list", () => ({
	getFavoritesList: vi.fn(),
}));

const mockedGetFavoritesList = vi.mocked(getFavoritesList);

beforeEach(() => {
	vi.clearAllMocks();
	favoriteStorage.ids = new Set([]);
	authStorage.user = { email: "user@example.com" };
});

describe("favorites button presenter", () => {
	it("держит загрузку на время запроса и выключает её после ответа", async () => {
		let resolveList!: (value: GetFavoritesListResult) => void;
		mockedGetFavoritesList.mockReturnValue(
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
		mockedGetFavoritesList.mockResolvedValue({
			ok: false,
			error: new ApiError("boom"),
		});

		const { result } = renderHook(() => usePresenter());
		await act(async () => {
			result.current.onOpen();
		});

		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(notifications.show).toHaveBeenCalledWith({
			color: "red",
			title: "Не удалось загрузить список «Избранное»",
			message: "boom",
		});
	});

	it("гость не открывает drawer, а видит ссылку на вход", () => {
		authStorage.user = null;

		const { result } = renderHook(() => usePresenter());

		expect(result.current.canManageFavorites).toBe(false);
		expect(result.current.label).toBe("Избранное");

		act(() => result.current.onOpen());

		expect(result.current.opened).toBe(false);
		expect(mockedGetFavoritesList).not.toHaveBeenCalled();
	});

	it("показывает счётчик из хранилища", () => {
		favoriteStorage.ids = new Set([1, 2, 3]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.label).toBe("Избранное · 3");
	});
});
