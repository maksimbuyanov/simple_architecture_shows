import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";

import { featureFlagStorage } from "../feature-flag-storage";
import { updateFeatureFlag } from "../update-feature-flag";

const cardStyle: FeatureFlag = {
	name: "shows.cardStyle",
	value: "classic",
};
const optimistic: FeatureFlag = {
	name: "shows.favoritesOptimistic",
	value: "off",
};

beforeEach(() => {
	featureFlagStorage.loadedFor = "user@example.com";
	featureFlagStorage.flags = new Map([
		[cardStyle.name, cardStyle],
		[optimistic.name, optimistic],
	]);
});

describe("updateFeatureFlag", () => {
	it("меняет только переданный флаг, сохраняя остальные", () => {
		const previous = featureFlagStorage.flags;

		updateFeatureFlag({ name: cardStyle.name, value: "poster" });

		expect(featureFlagStorage.flags.get(cardStyle.name)?.value).toBe("poster");
		expect(featureFlagStorage.flags.get(optimistic.name)).toBe(optimistic);
		expect(featureFlagStorage.flags).not.toBe(previous);
	});

	it("не меняет loadedFor", () => {
		updateFeatureFlag({ name: cardStyle.name, value: "poster" });

		expect(featureFlagStorage.loadedFor).toBe("user@example.com");
	});
});
