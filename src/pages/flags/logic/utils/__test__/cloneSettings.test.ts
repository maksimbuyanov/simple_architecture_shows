import { describe, expect, it } from "vitest";

import type { FeatureFlagSetting } from "~/libs/backend-client/types";

import { cloneSettings } from "../cloneSettings";

const setting: FeatureFlagSetting = {
	name: "shows.cardStyle",
	options: ["classic", "poster"],
	values: { authenticated: "classic", guest: "classic" },
};

describe("cloneSettings", () => {
	it("создаёт независимую копию настроек", () => {
		const [clone] = cloneSettings([setting]);

		clone.values.guest = "poster";

		expect(setting.values.guest).toBe("classic");
	});
});
