// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	AUTH_SESSION_STORAGE_KEY,
	authStorage,
} from "~/modules/auth/storages/session";
import { backendClient } from "~/shared/api/backend-client";
import { ApiError } from "~/shared/api/errors";

import { login } from "./login";

vi.mock("~/shared/api/backend-client", () => ({
	backendClient: { login: vi.fn() },
}));

const mockedLogin = vi.mocked(backendClient.login);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	authStorage.user = null;
});

describe("login task", () => {
	it("нормализует email, запоминает id сессии и открывает сессию", async () => {
		mockedLogin.mockResolvedValue({
			ok: true,
			data: { user: { email: "user@example.com" }, sessionId: "session-1" },
		});

		const result = await login("  User@Example.COM ");

		expect(mockedLogin).toHaveBeenCalledWith({ email: "user@example.com" });
		expect(result).toEqual({
			ok: true,
			data: { email: "user@example.com" },
		});
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBe("session-1");
		expect(authStorage.user).toEqual({ email: "user@example.com" });
	});

	it("не идёт в backend с пустым email", async () => {
		const result = await login("   ");

		expect(result.ok).toBe(false);
		expect(mockedLogin).not.toHaveBeenCalled();
		expect(authStorage.user).toBeNull();
	});

	it("при ошибке backend не запоминает сессию", async () => {
		mockedLogin.mockResolvedValue({
			ok: false,
			error: new ApiError("Введите корректный email", "BAD_REQUEST"),
		});

		const result = await login("broken");

		expect(result.ok).toBe(false);
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(authStorage.user).toBeNull();
	});
});
