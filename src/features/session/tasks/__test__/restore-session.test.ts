// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { ApiError, AuthError, backendClient } from "~/libs/backend-client";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/features/session/storages/user";

import { restoreSession } from "../restore-session";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/libs/backend-client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/libs/backend-client")>();

	return {
		...actual,
		backendClient: { restore: vi.fn() },
	};
});

const mockedRestore = vi.mocked(backendClient.restore);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	userStorage.user = null;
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
		expect(userStorage.user).toEqual({ email: "user@example.com" });
		expect(track).toHaveBeenCalledWith("sessionRestored");
	});

	it("ничего не делает без сохранённой сессии", async () => {
		await restoreSession();

		expect(mockedRestore).not.toHaveBeenCalled();
		expect(userStorage.user).toBeNull();
		expect(track).not.toHaveBeenCalled();
	});

	it("при отказе backend забывает сессию и остаётся гостем", async () => {
		localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "expired");
		mockedRestore.mockResolvedValue({
			ok: false,
			error: new AuthError("Сессия истекла, войдите заново"),
		});

		await restoreSession();

		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBeNull();
		expect(userStorage.user).toBeNull();
	});

	it("при временной ошибке backend сохраняет сессию и остаётся гостем", async () => {
		localStorage.setItem(AUTH_SESSION_STORAGE_KEY, "session-1");
		mockedRestore.mockResolvedValue({
			ok: false,
			error: new ApiError("Service Worker недоступен", "INTERNAL"),
		});

		await restoreSession();

		expect(localStorage.getItem(AUTH_SESSION_STORAGE_KEY)).toBe("session-1");
		expect(userStorage.user).toBeNull();
	});
});
