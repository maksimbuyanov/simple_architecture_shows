// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { sessionCleanupRegistry } from "../core/SessionCleanupRegistry";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";
import { invalidateSession } from "./invalidate-session";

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

	it("выполняет зарегистрированные очистки персональных данных", () => {
		const cleanup = vi.fn();
		const unregister = sessionCleanupRegistry.register(cleanup);

		invalidateSession();

		expect(cleanup).toHaveBeenCalledOnce();

		unregister();
	});
});
