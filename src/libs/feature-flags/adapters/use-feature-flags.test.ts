// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { userStorage } from "~/storages/user";

import { featureFlagStorage } from "./feature-flag-storage";
import { loadFeatureFlags } from "./load-feature-flags";
import { useFeatureFlags } from "./use-feature-flags";

vi.mock("./load-feature-flags", () => ({
	loadFeatureFlags: vi.fn(),
}));

const mockedLoad = vi.mocked(loadFeatureFlags);

beforeEach(() => {
	vi.clearAllMocks();
	userStorage.user = null;
	featureFlagStorage.loadedFor = undefined;
	featureFlagStorage.flags = new Map();
});

afterEach(() => {
	cleanup();
});

describe("useFeatureFlags", () => {
	it("не грузит повторно, если флаги уже загружены для пользователя", () => {
		userStorage.user = { email: "user@example.com" };
		featureFlagStorage.loadedFor = "user@example.com";

		renderHook(() => useFeatureFlags());

		expect(mockedLoad).not.toHaveBeenCalled();
	});

	it("грузит флаги при первом маунте для гостя", () => {
		renderHook(() => useFeatureFlags());

		expect(mockedLoad).toHaveBeenCalledWith(null);
	});

	it("грузит флаги при смене пользователя", () => {
		featureFlagStorage.loadedFor = null;

		renderHook(() => useFeatureFlags());
		expect(mockedLoad).not.toHaveBeenCalled();

		act(() => {
			userStorage.user = { email: "user@example.com" };
		});

		expect(mockedLoad).toHaveBeenCalledWith({ email: "user@example.com" });
	});
});
