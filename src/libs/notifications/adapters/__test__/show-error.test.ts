// @vitest-environment jsdom
import { notifications } from "@mantine/notifications";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";

import { showError } from "../notifications";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("@mantine/notifications", () => ({
	notifications: { show: vi.fn() },
	Notifications: () => null,
}));

beforeEach(() => {
	vi.clearAllMocks();
});

describe("showError", () => {
	it("показывает тост и фиксирует событие errorShown", () => {
		showError("Не удалось", "boom");

		expect(notifications.show).toHaveBeenCalled();
		expect(track).toHaveBeenCalledWith("errorShown", {
			title: "Не удалось",
			message: "boom",
		});
	});
});
