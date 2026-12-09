// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { featureFlagStorage } from "../feature-flag-storage";
import { loadFeatureFlags } from "../load-feature-flags";
import { useFeatureFlagSync } from "../use-feature-flag-sync";

vi.mock("../load-feature-flags", () => ({
	loadFeatureFlags: vi.fn(),
}));

const mockedLoad = vi.mocked(loadFeatureFlags);

beforeEach(() => {
	vi.clearAllMocks();
	featureFlagStorage.loadedFor = undefined;
	featureFlagStorage.flags = new Map();
});

afterEach(() => {
	cleanup();
});

describe("useFeatureFlagSync", () => {
	it("не грузит повторно, если флаги уже загружены для пользователя", () => {
		featureFlagStorage.loadedFor = "user@example.com";

		renderHook(() => useFeatureFlagSync({ email: "user@example.com" }));

		expect(mockedLoad).not.toHaveBeenCalled();
	});

	it("грузит флаги при первом маунте для гостя", () => {
		renderHook(() => useFeatureFlagSync(null));

		expect(mockedLoad).toHaveBeenCalledWith(null);
	});

	it("грузит флаги при смене пользователя", () => {
		featureFlagStorage.loadedFor = null;

		const { rerender } = renderHook(
			({ user }: { user: { email: string } | null }) =>
				useFeatureFlagSync(user),
			{ initialProps: { user: null as { email: string } | null } },
		);
		expect(mockedLoad).not.toHaveBeenCalled();

		act(() => {
			rerender({ user: { email: "user@example.com" } });
		});

		expect(mockedLoad).toHaveBeenCalledWith({ email: "user@example.com" });
	});
});
