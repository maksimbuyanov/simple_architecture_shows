// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import { useFeatureFlagSync } from "~/libs/feature-flags";
import { userStorage } from "~/storages/user";

import { FeatureFlags } from "../index";

vi.mock("~/libs/feature-flags", () => ({ useFeatureFlagSync: vi.fn() }));

afterEach(() => {
	cleanup();
	userStorage.user = null;
	vi.clearAllMocks();
});

it("синхронизирует флаги гостя и пользователя без отрисовки UI", () => {
	const { container } = render(<FeatureFlags />);
	expect(container.firstChild).toBeNull();
	expect(useFeatureFlagSync).toHaveBeenLastCalledWith(null);

	const user = { email: "user@example.com" };
	act(() => {
		userStorage.user = user;
	});
	expect(useFeatureFlagSync).toHaveBeenLastCalledWith(user);

	act(() => {
		userStorage.user = null;
	});
	expect(useFeatureFlagSync).toHaveBeenLastCalledWith(null);
	expect(container.firstChild).toBeNull();
});
