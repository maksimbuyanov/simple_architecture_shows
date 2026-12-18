import { beforeEach, describe, expect, it, vi } from "vitest";

import type { FeatureFlagSetting } from "~/backend/contract/entities";
import { track } from "~/libs/analytics";
import { ApiError, backendClient } from "~/libs/backend-client";

import { type FlagChange, saveFlagSettings } from "../save-flag-settings";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/libs/backend-client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/libs/backend-client")>();

	return {
		...actual,
		backendClient: { setFlag: vi.fn() },
	};
});

const mockedSetFlag = vi.mocked(backendClient.setFlag);

const setting: FeatureFlagSetting = {
	name: "shows.cardStyle",
	options: ["classic", "poster"],
	values: { authenticated: "poster", guest: "poster" },
};

const changes: FlagChange[] = [
	{ name: "shows.cardStyle", group: "guest", value: "poster" },
	{ name: "shows.cardStyle", group: "authenticated", value: "poster" },
];

beforeEach(() => {
	vi.clearAllMocks();
});

describe("saveFlagSettings", () => {
	it("отправляет изменения по очереди", async () => {
		mockedSetFlag.mockResolvedValue({ ok: true, data: setting });

		const result = await saveFlagSettings(changes);

		expect(mockedSetFlag.mock.calls.map(([params]) => params)).toEqual(changes);
		expect(result).toEqual({ ok: true, failed: [] });
		expect(track).toHaveBeenCalledWith("flagsSaved", { changedCount: 2 });
	});

	it("собирает ошибки с названием флага", async () => {
		mockedSetFlag
			.mockResolvedValueOnce({ ok: true, data: setting })
			.mockResolvedValueOnce({
				ok: false,
				error: new ApiError("boom", "INTERNAL"),
			});

		const result = await saveFlagSettings(changes);

		expect(result.ok).toBe(false);
		expect(result.failed).toHaveLength(1);
		expect(result.failed[0].change).toEqual(changes[1]);
		expect(result.failed[0].error.message).toBe("boom");
		expect(track).not.toHaveBeenCalled();
	});
});
