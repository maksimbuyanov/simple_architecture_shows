// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeShow } from "~/modules/shows-search/logic/test-fixtures";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/storages/user";

import { logout } from "./logout";

vi.mock("~/shared/api/backend-client", () => ({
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

		await logout();

		expect(mockedLogout).toHaveBeenCalledWith({ sessionId: "session-1" });
		expect(userStorage.user).toBeNull();
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.shows).toEqual([]);
	});

	it("без сохранённой сессии не идёт в backend, но чистит пользователя", async () => {
		localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);

		await logout();

		expect(mockedLogout).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
		expect(favoriteStorage.ids.size).toBe(0);
	});
});
