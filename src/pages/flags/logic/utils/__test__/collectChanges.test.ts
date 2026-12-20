import { describe, expect, it } from "vitest";

import type { FeatureFlagSetting } from "~/libs/backend-client/types";

import { collectChanges } from "../collectChanges";

const saved: FeatureFlagSetting = {
	name: "shows.cardStyle",
	options: ["classic", "poster"],
	values: { authenticated: "classic", guest: "classic" },
};

describe("collectChanges", () => {
	it("возвращает только изменённые значения по аудиториям", () => {
		const draft: FeatureFlagSetting[] = [
			{
				...saved,
				values: { authenticated: "classic", guest: "poster" },
			},
		];

		expect(collectChanges(draft, [saved])).toEqual([
			{ name: "shows.cardStyle", group: "guest", value: "poster" },
		]);
	});
});
