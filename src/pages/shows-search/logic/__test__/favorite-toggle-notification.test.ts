import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { showError, showSuccess } from "~/libs/notifications";

import { notifyFavoriteToggle } from "../favorite-toggle-notification";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
	showSuccess: vi.fn(),
}));

beforeEach(() => {
	vi.clearAllMocks();
});

describe("notifyFavoriteToggle", () => {
	it("показывает успех добавления", () => {
		notifyFavoriteToggle({ ok: true, action: "add" });

		expect(showSuccess).toHaveBeenCalledWith("Добавлено в избранное");
	});

	it("показывает ошибку удаления", () => {
		notifyFavoriteToggle({
			ok: false,
			action: "remove",
			error: new ApiError("boom"),
		});

		expect(showError).toHaveBeenCalledWith(
			"Не удалось удалить из «Избранного»",
			"boom",
		);
	});
});
