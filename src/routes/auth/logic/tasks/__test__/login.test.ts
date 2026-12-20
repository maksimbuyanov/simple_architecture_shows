// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { ApiError, backendClient } from "~/libs/backend-client";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/features/session";

import { login } from "../login";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/libs/backend-client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/libs/backend-client")>();

	return {
		...actual,
		backendClient: { login: vi.fn() },
	};
});

const mockedLogin = vi.mocked(backendClient.login);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	userStorage.user = null;
});

describe("login task", () => {
	it("нормализует email, запоминает id сессии и открывает сессию", async () => {
		mockedLogin.mockResolvedValue({
			ok: true,
			data: {
				user: { email: "user@example.com" },
				sessionId: "session-1",
			},
		});

		const result = await login("  User@Example.COM ");

		expect(mockedLogin).toHaveBeenCalledWith({ email: "user@example.com" });
		expect(result).toEqual({
			ok: true,
			data: { email: "user@example.com" },
		});
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBe("session-1");
		expect(userStorage.user).toEqual({ email: "user@example.com" });
		expect(track).toHaveBeenCalledWith("loginSucceeded", {
			email: "user@example.com",
		});
	});

	it("не идёт в backend с пустым email", async () => {
		const result = await login("   ");

		expect(result.ok).toBe(false);
		expect(mockedLogin).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
		expect(track).toHaveBeenCalledWith("loginFailed", {
			reason: "empty-email",
		});
	});

	it("при ошибке backend не запоминает сессию", async () => {
		mockedLogin.mockResolvedValue({
			ok: false,
			error: new ApiError("Введите корректный email", "BAD_REQUEST"),
		});

		const result = await login("broken");

		expect(result.ok).toBe(false);
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(userStorage.user).toBeNull();
		expect(track).toHaveBeenCalledWith("loginFailed", {
			reason: "backend",
			message: "Введите корректный email",
		});
	});
});
