import { beforeEach, describe, expect, it } from "vitest";

import type { FeatureFlag } from "~/backend/contract/entities";
import { FEATURE_FLAG_MESSAGE_TYPE } from "~/backend/contract/feature-flags";

import { applyFeatureFlagMessage } from "../apply-feature-flag-message";
import { featureFlagStorage } from "../feature-flag-storage";

const flag: FeatureFlag = {
	name: "shows.cardStyle",
	value: "classic",
};

beforeEach(() => {
	featureFlagStorage.loadedFor = null;
	featureFlagStorage.flags = new Map([[flag.name, flag]]);
});

describe("applyFeatureFlagMessage", () => {
	it("применяет валидное сообщение featureFlag", () => {
		const handled = applyFeatureFlagMessage({
			type: FEATURE_FLAG_MESSAGE_TYPE,
			name: flag.name,
			value: "poster",
			group: "guest",
		});

		expect(handled).toBe(true);
		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("poster");
	});

	it("игнорирует сообщение другого типа", () => {
		const handled = applyFeatureFlagMessage({ type: "other" });

		expect(handled).toBe(false);
		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("classic");
	});

	it("игнорирует некорректное сообщение featureFlag", () => {
		const handled = applyFeatureFlagMessage({
			type: FEATURE_FLAG_MESSAGE_TYPE,
			name: flag.name,
			value: "poster",
			group: "unknown",
		});

		expect(handled).toBe(false);
		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("classic");
	});

	it("обрабатывает сообщение чужой аудитории, но не меняет стор", () => {
		const handled = applyFeatureFlagMessage({
			type: FEATURE_FLAG_MESSAGE_TYPE,
			name: flag.name,
			value: "poster",
			group: "authenticated",
		});

		expect(handled).toBe(true);
		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("classic");
	});
});
