// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	SHOWS_CARD_STYLE_FLAG,
	SHOWS_FAVORITES_OPTIMISTIC_FLAG,
} from "~/backend/contract/feature-flags";
import { featureFlagStorage } from "~/libs/feature-flags";
import { makeShow } from "~/pages/shows-search/logic/__test__/test-fixtures";
import { notifyFavoriteToggle } from "~/pages/shows-search/logic/favorite-toggle-notification";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";
import { toggleFavorite } from "~/pages/shows-search/tasks/toggle-favorite";
import { userStorage } from "~/storages/user";

import { usePresenter } from "../usePresenter";

vi.mock("~/pages/shows-search/tasks/toggle-favorite", () => ({
	toggleFavorite: vi.fn(),
}));
vi.mock("~/pages/shows-search/logic/favorite-toggle-notification", () => ({
	notifyFavoriteToggle: vi.fn(),
}));

const mockedToggleFavorite = vi.mocked(toggleFavorite);
const mockedNotify = vi.mocked(notifyFavoriteToggle);

const show = makeShow(1);

function deferred<T>() {
	let resolve!: (value: T) => void;
	const promise = new Promise<T>((res) => {
		resolve = res;
	});
	return { promise, resolve };
}

beforeEach(() => {
	vi.clearAllMocks();
	featureFlagStorage.flags = new Map();
	userStorage.user = { email: "user@example.com" };
	favoriteStorage.ids = new Set([1]);
	mockedToggleFavorite.mockResolvedValue({ ok: true, action: "add" });
});

describe("favorite card presenter", () => {
	it("берёт заливку звезды из общего стора", () => {
		const { result } = renderHook(() => usePresenter({ show }));

		expect(result.current.isFavorite).toBe(true);

		act(() => {
			favoriteStorage.ids = new Set();
		});

		expect(result.current.isFavorite).toBe(false);
	});

	it("для гостя запрещает управлять избранным", () => {
		userStorage.user = null;

		const { result } = renderHook(() => usePresenter({ show }));

		expect(result.current.canToggleFavorite).toBe(false);
		expect(result.current.isFavorite).toBe(false);
	});

	it("держит isPending, пока переключение не завершится", async () => {
		const toggle = deferred<Awaited<ReturnType<typeof toggleFavorite>>>();
		mockedToggleFavorite.mockReturnValue(toggle.promise);

		const { result } = renderHook(() => usePresenter({ show }));

		act(() => {
			result.current.onToggle();
		});
		expect(result.current.isPending).toBe(true);

		toggle.resolve({ ok: true, action: "add" });
		await waitFor(() => expect(result.current.isPending).toBe(false));
		expect(mockedNotify).toHaveBeenCalledWith({ ok: true, action: "add" });
	});

	it("передаёт оптимистичный режим из фича-флага", async () => {
		featureFlagStorage.flags = new Map([
			[
				SHOWS_FAVORITES_OPTIMISTIC_FLAG,
				{ name: SHOWS_FAVORITES_OPTIMISTIC_FLAG, value: "on" },
			],
		]);

		const { result } = renderHook(() => usePresenter({ show }));

		await act(async () => {
			await result.current.onToggle();
		});

		expect(mockedToggleFavorite).toHaveBeenCalledWith(show.id, true);
	});

	it("берёт вариант карточки из фича-флага", () => {
		featureFlagStorage.flags = new Map([
			[SHOWS_CARD_STYLE_FLAG, { name: SHOWS_CARD_STYLE_FLAG, value: "poster" }],
		]);

		const { result } = renderHook(() => usePresenter({ show }));

		expect(result.current.variant).toBe("poster");
	});
});
