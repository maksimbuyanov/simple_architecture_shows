import { describe, expect, it } from "vitest";

import type { FeatureFlagSetting } from "~/backend/contract/entities";

import { toFlagViewModels } from "../toFlagViewModels";

describe("toFlagViewModels", () => {
	it("преобразует опции и значения в строки для View", () => {
		const draft: FeatureFlagSetting[] = [
			{
				name: "shows.cardStyle",
				options: ["classic", "poster"],
				values: { authenticated: true, guest: false },
			},
		];

		expect(toFlagViewModels(draft)).toEqual([
			{
				name: "shows.cardStyle",
				options: ["classic", "poster"],
				values: { authenticated: "true", guest: "false" },
			},
		]);
	});
});
