import { notifications } from "@mantine/notifications";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/shared/api/errors";

import { notifyFavoriteToggle } from "./favorite-toggle-notification";

vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
}));

beforeEach(() => {
	vi.clearAllMocks();
});

describe("notifyFavoriteToggle", () => {
	it("показывает успех добавления", () => {
		notifyFavoriteToggle({ ok: true, action: "add" });

		expect(notifications.show).toHaveBeenCalledWith({
			title: "Добавлено в избранное",
			message: "",
		});
	});

	it("показывает ошибку удаления", () => {
		notifyFavoriteToggle({
			ok: false,
			action: "remove",
			error: new ApiError("boom"),
		});

		expect(notifications.show).toHaveBeenCalledWith({
			color: "red",
			title: "Не удалось удалить из «Избранного»",
			message: "boom",
		});
	});
});
