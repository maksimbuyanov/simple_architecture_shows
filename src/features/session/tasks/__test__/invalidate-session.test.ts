// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/features/session/storages/user";

import { invalidateSession } from "../invalidate-session";

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	userStorage.user = { email: "user@example.com" };
});

describe("invalidateSession", () => {
	it("забывает id сессии и пользователя", () => {
		localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "session-1");

		invalidateSession();

		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(userStorage.user).toBeNull();
	});
});
