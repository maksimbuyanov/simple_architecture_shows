// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { backendClient } from "~/libs/backend-client";
import { loadFeatureFlags } from "~/libs/feature-flags";
import { ApiError } from "~/shared/api/errors";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/storages/user";

import { login } from "./login";

vi.mock("~/libs/backend-client", () => ({
	backendClient: { login: vi.fn() },
}));
vi.mock("~/libs/feature-flags", () => ({
	loadFeatureFlags: vi.fn(),
}));

const mockedLogin = vi.mocked(backendClient.login);
const mockedLoadFeatureFlags = vi.mocked(loadFeatureFlags);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	userStorage.user = null;
});

describe("login task", () => {
	it("нормализует email, запоминает id сессии и грузит флаги", async () => {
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
		expect(mockedLoadFeatureFlags).toHaveBeenCalledWith({
			email: "user@example.com",
		});
	});

	it("не идёт в backend с пустым email", async () => {
		const result = await login("   ");

		expect(result.ok).toBe(false);
		expect(mockedLogin).not.toHaveBeenCalled();
		expect(mockedLoadFeatureFlags).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
	});

	it("при ошибке backend не запоминает сессию и не грузит флаги", async () => {
		mockedLogin.mockResolvedValue({
			ok: false,
			error: new ApiError("Введите корректный email", "BAD_REQUEST"),
		});

		const result = await login("broken");

		expect(result.ok).toBe(false);
		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(mockedLoadFeatureFlags).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
	});
});
