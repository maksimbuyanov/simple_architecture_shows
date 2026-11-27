// @vitest-environment jsdom

import { notifications } from "@mantine/notifications";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getAllFavorite } from "~/modules/shows-search/logic/tasks/get-all-favorite";

import { usePresenter } from "./usePresenter";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));
vi.mock("~/modules/shows-search/logic/tasks/get-all-favorite", () => ({
	getAllFavorite: vi.fn(),
}));

const mockedGetAllFavorite = vi.mocked(getAllFavorite);

beforeEach(() => {
	vi.clearAllMocks();
});

describe("app presenter", () => {
	it("показывает тост, если избранное не загрузилось", async () => {
		mockedGetAllFavorite.mockResolvedValue({ ok: false, error: "boom" });

		renderHook(() => usePresenter());

		await waitFor(() =>
			expect(notifications.show).toHaveBeenCalledWith({
				color: "red",
				title: "Не удалось загрузить список «Избранное»",
				message: "boom",
			}),
		);
	});

	it("не показывает тост при успешной загрузке", async () => {
		mockedGetAllFavorite.mockResolvedValue({ ok: true });

		renderHook(() => usePresenter());

		await waitFor(() => expect(mockedGetAllFavorite).toHaveBeenCalled());
		expect(notifications.show).not.toHaveBeenCalled();
	});
});
