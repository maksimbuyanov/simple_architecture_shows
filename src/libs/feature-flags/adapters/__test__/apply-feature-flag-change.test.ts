import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";

import { applyFeatureFlagChange } from "../apply-feature-flag-change";
import { featureFlagStorage } from "../feature-flag-storage";

const flag: FeatureFlag = {
	name: "shows.cardStyle",
	value: "classic",
};

beforeEach(() => {
	featureFlagStorage.loadedFor = null;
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
		featureFlagStorage.loadedFor = "user@example.com";

		applyFeatureFlagChange("shows.cardStyle", "poster", "guest");
		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"classic",
		);

		applyFeatureFlagChange("shows.cardStyle", "poster", "authenticated");
		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"poster",
		);
	});

	it("игнорирует событие, пока флаги не загружены", () => {
		featureFlagStorage.loadedFor = undefined;

		applyFeatureFlagChange("shows.cardStyle", "poster", "guest");

		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"classic",
		);
	});

	it("игнорирует неизвестный флаг", () => {
		applyFeatureFlagChange("unknown", "value", "guest");

		expect(featureFlagStorage.flags.has("unknown")).toBe(false);
	});

	it("меняет только свой флаг и сохраняет остальные", () => {
		const optimistic: FeatureFlag = {
			name: "shows.favoritesOptimistic",
			value: "off",
		};
		featureFlagStorage.flags = new Map([
			[flag.name, flag],
			[optimistic.name, optimistic],
		]);

		applyFeatureFlagChange("shows.cardStyle", "poster", "guest");

		expect(featureFlagStorage.flags.get("shows.cardStyle")?.value).toBe(
			"poster",
		);
		expect(featureFlagStorage.flags.get("shows.favoritesOptimistic")).toBe(
			optimistic,
		);
		expect(featureFlagStorage.loadedFor).toBeNull();
	});
});
