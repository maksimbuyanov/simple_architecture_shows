// @vitest-environment jsdom

import { notifications } from "@mantine/notifications";
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setUnauthorizedHandler } from "../shared/api/backend-client";
import { userStorage } from "../storages/user";
import { invalidateSession } from "../tasks/invalidate-session";
import { useUnauthorizedHandler } from "./useUnauthorizedHandler";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));
vi.mock("../shared/api/backend-client", () => ({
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
		expect(notifications.show).toHaveBeenCalledWith({
			color: "red",
			title: "Сессия истекла",
			message: "Войдите снова",
		});
	});

	it("для гостя ничего не делает", () => {
		userStorage.user = null;
		renderHook(() => useUnauthorizedHandler());
		const handler = mockedSetUnauthorizedHandler.mock.calls[0][0];

		act(() => handler?.());

		expect(mockedInvalidateSession).not.toHaveBeenCalled();
	});
});
