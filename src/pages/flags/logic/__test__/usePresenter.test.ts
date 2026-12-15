// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { FeatureFlagSetting } from "~/backend/contract/entities";
import { showError, showSuccess } from "~/libs/notifications";

import { loadFlagSettings } from "../tasks/load-flag-settings";
import { saveFlagSettings } from "../tasks/save-flag-settings";
import { usePresenter } from "../usePresenter";

vi.mock("~/logic/useCanEditFlags", () => ({
	useCanEditFlags: () => true,
}));
vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
	showSuccess: vi.fn(),
}));
vi.mock("~/libs/fake-waiter", () => ({
	fakeWaiter: (promise: Promise<unknown>) => promise,
}));
vi.mock("../tasks/load-flag-settings", () => ({
	loadFlagSettings: vi.fn(),
}));
vi.mock("../tasks/save-flag-settings", () => ({
	saveFlagSettings: vi.fn(),
}));

const mockedLoad = vi.mocked(loadFlagSettings);
const mockedSave = vi.mocked(saveFlagSettings);

const setting: FeatureFlagSetting = {
	name: "shows.cardStyle",
	options: ["classic", "poster"],
	values: { authenticated: "classic", guest: "classic" },
};

beforeEach(() => {
	vi.clearAllMocks();
	mockedLoad.mockResolvedValue({ ok: true, data: [setting] });
	mockedSave.mockResolvedValue({ ok: true, failed: [] });
});

describe("flags presenter", () => {
	it("держит черновик, сбрасывает и сохраняет изменения", async () => {
		const { result } = renderHook(() => usePresenter());

		await waitFor(() => expect(result.current.loading).toBe(false));
		expect(result.current.flags).toHaveLength(1);
		expect(result.current.isDirty).toBe(false);

		act(() =>
			result.current.onChangeFlag("shows.cardStyle", "guest", "poster"),
		);
		expect(result.current.isDirty).toBe(true);
		expect(result.current.flags[0].values.guest).toBe("poster");

		act(() => result.current.onReset());
		expect(result.current.isDirty).toBe(false);
		expect(result.current.flags[0].values.guest).toBe("classic");

		act(() =>
			result.current.onChangeFlag("shows.cardStyle", "guest", "poster"),
		);
		await act(async () => {
			await result.current.onSave();
		});

		expect(mockedSave).toHaveBeenCalledWith([
			{ name: "shows.cardStyle", group: "guest", value: "poster" },
		]);
		expect(showSuccess).toHaveBeenCalledWith("Флаги сохранены");
	});

	it("показывает, какой флаг не удалось сохранить", async () => {
		mockedSave.mockResolvedValue({
			ok: false,
			failed: [
				{
					change: {
						name: "shows.cardStyle",
						group: "guest",
						value: "poster",
					},
					error: new Error("boom"),
				},
			],
		});

		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(result.current.loading).toBe(false));

		act(() =>
			result.current.onChangeFlag("shows.cardStyle", "guest", "poster"),
		);
		await act(async () => {
			await result.current.onSave();
		});

		expect(showError).toHaveBeenCalledWith(
			"Не удалось сохранить флаги",
			"shows.cardStyle (Гости): boom",
		);
	});
});
