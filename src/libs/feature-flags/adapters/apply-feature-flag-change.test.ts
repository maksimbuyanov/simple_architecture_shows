import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";
import { userStorage } from "~/storages/user";

import { applyFeatureFlagChange } from "./apply-feature-flag-change";
import { featureFlagStorage } from "./feature-flag-storage";

const flag: FeatureFlag = {
	name: "shows.cardStyle",
	value: "classic",
};

beforeEach(() => {
	userStorage.user = null;
	featureFlagStorage.flags = new Map([[flag.name, flag]]);
});

describe("applyFeatureFlagChange", () => {
	it("обновляет значение для текущей аудитории", () => {
		applyFeatureFlagChange("shows.cardStyle", "poster", "guest");

		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"poster",
		);
	});

	it("игнорирует событие чужой аудитории", () => {
		applyFeatureFlagChange("shows.cardStyle", "poster", "authenticated");

		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"classic",
		);
	});

	it("для авторизованного применяет authenticated и игнорирует guest", () => {
		userStorage.user = { email: "user@example.com" };

		applyFeatureFlagChange("shows.cardStyle", "poster", "guest");
		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"classic",
		);

		applyFeatureFlagChange("shows.cardStyle", "poster", "authenticated");
		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"poster",
		);
	});

	it("игнорирует неизвестный флаг", () => {
		applyFeatureFlagChange("unknown", "value", "guest");

		expect(featureFlagStorage.flags.has("unknown")).toBe(false);
	});
});
