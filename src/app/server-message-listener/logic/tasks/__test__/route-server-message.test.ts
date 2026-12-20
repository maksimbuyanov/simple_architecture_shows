import { beforeEach, describe, expect, it } from "vitest";

import { FEATURE_FLAG_MESSAGE_TYPE } from "~/libs/backend-client";
import type { FeatureFlag } from "~/libs/backend-client/types";
import { featureFlagStorage } from "~/libs/feature-flags";

import { routeServerMessage } from "../route-server-message";

const flag: FeatureFlag = {
	name: "shows.cardStyle",
	value: "classic",
};

beforeEach(() => {
	featureFlagStorage.loadedFor = null;
	featureFlagStorage.flags = new Map([[flag.name, flag]]);
});

describe("routeServerMessage", () => {
	it("применяет сообщение featureFlag", () => {
		routeServerMessage({
			type: FEATURE_FLAG_MESSAGE_TYPE,
			name: flag.name,
			value: "poster",
			group: "guest",
		});

		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("poster");
	});

	it("игнорирует неизвестное сообщение", () => {
		routeServerMessage({ type: "unknown" });

		expect(featureFlagStorage.flags.get(flag.name)?.value).toBe("classic");
	});
});
