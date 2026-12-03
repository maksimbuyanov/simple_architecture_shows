// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnauthorizedHandler } from "../libs/backend-client";
import { showError } from "../libs/notifications";
import { userStorage } from "../storages/user";
import { invalidateSession } from "../tasks/invalidate-session";
import { useUnauthorizedHandler } from "./useUnauthorizedHandler";

vi.mock("../libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("../libs/backend-client", () => ({
	setUnauthorizedHandler: vi.fn(),
}));
vi.mock("../tasks/invalidate-session", () => ({
	invalidateSession: vi.fn(),
}));

const mockedSetUnauthorizedHandler = vi.mocked(setUnauthorizedHandler);
const mockedInvalidateSession = vi.mocked(invalidateSession);

beforeEach(() => {
	vi.clearAllMocks();
	userStorage.user = { email: "user@example.com" };
});

afterEach(() => {
	cleanup();
});

describe("useUnauthorizedHandler", () => {
	it("регистрирует обработчик, инвалидирует сессию и показывает тост", () => {
		renderHook(() => useUnauthorizedHandler());
		const handler = mockedSetUnauthorizedHandler.mock.calls[0][0];

		act(() => handler?.());

		expect(mockedInvalidateSession).toHaveBeenCalled();
		expect(showError).toHaveBeenCalledWith("Сессия истекла", "Войдите снова");
	});

	it("для гостя ничего не делает", () => {
		userStorage.user = null;
		renderHook(() => useUnauthorizedHandler());
		const handler = mockedSetUnauthorizedHandler.mock.calls[0][0];

		act(() => handler?.());

		expect(mockedInvalidateSession).not.toHaveBeenCalled();
	});
});
