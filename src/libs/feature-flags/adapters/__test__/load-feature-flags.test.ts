import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, backendClient } from "~/libs/backend-client";

import { featureFlagStorage } from "../feature-flag-storage";
import { loadFeatureFlags } from "../load-feature-flags";

vi.mock("~/libs/backend-client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/libs/backend-client")>();

	return {
		...actual,
		backendClient: { getFlags: vi.fn() },
	};
});

const mockedGetFlags = vi.mocked(backendClient.getFlags);

beforeEach(() => {
	vi.clearAllMocks();
	featureFlagStorage.flags = new Map();
	featureFlagStorage.loadedFor = undefined;
});

describe("loadFeatureFlags", () => {
	it("складывает флаги в стор и запоминает гостя", async () => {
		mockedGetFlags.mockResolvedValue({
			ok: true,
			data: [{ name: "shows.cardStyle", value: "poster" }],
		});

		await loadFeatureFlags(null);

		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"poster",
		);
		expect(featureFlagStorage.loadedFor).toBeNull();
	});

	it("запоминает email пользователя", async () => {
		mockedGetFlags.mockResolvedValue({
			ok: true,
			data: [{ name: "shows.cardStyle", value: "poster" }],
		});

		await loadFeatureFlags({ email: "user@example.com" });

		expect(featureFlagStorage.loadedFor).toBe("user@example.com");
	});

	it("при ошибке backend не трогает стор", async () => {
		mockedGetFlags.mockResolvedValue({
			ok: false,
			error: new ApiError("backend недоступен", "INTERNAL"),
		});

		await loadFeatureFlags(null);

		expect(featureFlagStorage.flags.size).toBe(0);
		expect(featureFlagStorage.loadedFor).toBeUndefined();
	});
});
