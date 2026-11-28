// @vitest-environment jsdom

import { notifications } from "@mantine/notifications";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { invalidateSession } from "~/modules/auth/logic/tasks/invalidate-session";
import { restoreSession } from "~/modules/auth/logic/tasks/restore-session";
import { authStorage } from "~/modules/auth/storages/session";
import { getAllFavorite } from "~/modules/shows-search/logic/tasks/get-all-favorite";
import { setUnauthorizedHandler } from "~/shared/api/backend-client";
import { ApiError } from "~/shared/api/errors";

import { usePresenter } from "./usePresenter";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));
vi.mock("~/modules/auth/logic/tasks/restore-session", () => ({
	restoreSession: vi.fn(),
}));
vi.mock("~/modules/auth/logic/tasks/invalidate-session", () => ({
	invalidateSession: vi.fn(),
}));
vi.mock("~/modules/shows-search/logic/tasks/get-all-favorite", () => ({
	getAllFavorite: vi.fn(),
}));
vi.mock("~/shared/api/backend-client", () => ({
	setUnauthorizedHandler: vi.fn(),
}));

const mockedGetAllFavorite = vi.mocked(getAllFavorite);
const mockedRestoreSession = vi.mocked(restoreSession);
const mockedInvalidateSession = vi.mocked(invalidateSession);
const mockedSetUnauthorized = vi.mocked(setUnauthorizedHandler);

beforeEach(() => {
	vi.clearAllMocks();
	localStorage.clear();
	authStorage.user = { email: "user@example.com" };
	mockedGetAllFavorite.mockResolvedValue({ ok: true });
});

afterEach(() => {
	cleanup();
});

describe("app presenter", () => {
	it("восстанавливает сессию при старте", () => {
		renderHook(() => usePresenter());

		expect(mockedRestoreSession).toHaveBeenCalled();
	});

	it("загружает избранное пользователя", async () => {
		renderHook(() => usePresenter());

		await waitFor(() => expect(mockedGetAllFavorite).toHaveBeenCalled());
	});

	it("показывает тост, если избранное не загрузилось", async () => {
		mockedGetAllFavorite.mockResolvedValue({
			ok: false,
			error: new ApiError("boom"),
		});

		renderHook(() => usePresenter());

		await waitFor(() =>
			expect(notifications.show).toHaveBeenCalledWith({
				color: "red",
				title: "Не удалось загрузить список «Избранное»",
				message: "boom",
			}),
		);
	});

	it("гость: не грузит избранное", () => {
		authStorage.user = null;

		renderHook(() => usePresenter());

		expect(mockedGetAllFavorite).not.toHaveBeenCalled();
	});

	it("регистрирует обработчик 401: чистит сессию и показывает один тост", () => {
		renderHook(() => usePresenter());
		const handler = mockedSetUnauthorized.mock.calls[0][0];

		act(() => handler?.());

		expect(mockedInvalidateSession).toHaveBeenCalled();
		expect(notifications.show).toHaveBeenCalledWith({
			color: "red",
			title: "Сессия истекла",
			message: "Войдите снова",
		});
	});
});
