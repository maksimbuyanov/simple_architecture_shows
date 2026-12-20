// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { backendClient } from "~/libs/backend-client";
import { makeShow } from "~/routes/shows-search/__test__/test-fixtures";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/features/session";

import { logout } from "../logout";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/libs/backend-client", () => ({
	backendClient: { logout: vi.fn() },
}));

const mockedLogout = vi.mocked(backendClient.logout);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	userStorage.user = { email: "user@example.com" };
	localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "session-1");
	favoriteStorage.shows = [makeShow(1)];
	favoriteStorage.ids = new Set([1]);
});

describe("logout task", () => {
	it("закрывает сессию на backend и очищает локальное состояние", async () => {
		mockedLogout.mockResolvedValue({ ok: true, data: null });
		let userAtTrack: unknown;
		vi.mocked(track).mockImplementation(() => {
			userAtTrack = userStorage.user;
		});

		await logout();

		expect(mockedLogout).toHaveBeenCalledWith({ sessionId: "session-1" });
		expect(userStorage.user).toBeNull();
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.shows).toEqual([]);
		expect(track).toHaveBeenCalledWith("logout");
		expect(userAtTrack).toEqual({ email: "user@example.com" });
	});

	it("без сохранённой сессии не идёт в backend, но чистит пользователя", async () => {
		localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);

		await logout();

		expect(mockedLogout).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
		expect(favoriteStorage.ids.size).toBe(0);
		expect(track).toHaveBeenCalledWith("logout");
	});
});
