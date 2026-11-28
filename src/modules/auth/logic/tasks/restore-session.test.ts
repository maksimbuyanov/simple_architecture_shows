// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	AUTH_SESSION_STORAGE_KEY,
	authStorage,
} from "~/modules/auth/storages/session";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
import { AuthError } from "~/shared/api/errors";

import { restoreSession } from "./restore-session";

vi.mock("~/shared/api/backend-client", () => ({
	backendClient: { restore: vi.fn() },
}));

const mockedRestore = vi.mocked(backendClient.restore);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	authStorage.user = null;
});

describe("restoreSession", () => {
	it("восстанавливает пользователя по id сессии", async () => {
		localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "session-1");
		mockedRestore.mockResolvedValue({
			ok: true,
			data: { email: "user@example.com" },
		});

		await restoreSession();

		expect(mockedRestore).toHaveBeenCalledWith({ sessionId: "session-1" });
		expect(authStorage.user).toEqual({ email: "user@example.com" });
	});

	it("ничего не делает без сохранённой сессии", async () => {
		await restoreSession();

		expect(mockedRestore).not.toHaveBeenCalled();
		expect(authStorage.user).toBeNull();
	});

	it("при отказе backend забывает сессию, чистит сторы и остаётся гостем", async () => {
		localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "expired");
		favoriteStorage.ids = new Set([1]);
		mockedRestore.mockResolvedValue({
			ok: false,
			error: new AuthError("Сессия истекла, войдите заново"),
		});

		await restoreSession();

		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(authStorage.user).toBeNull();
		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.ids.size).toBe(0);
	});
});
