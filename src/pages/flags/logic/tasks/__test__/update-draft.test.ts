import { describe, expect, it } from "vitest";

import type { FeatureFlagSetting } from "~/backend/contract/entities";

import { updateDraft } from "../update-draft";

const settings: FeatureFlagSetting[] = [
	{
		name: "shows.cardStyle",
		options: ["classic", "poster"],
		values: { authenticated: "classic", guest: "classic" },
	},
	{
		name: "shows.pageSize",
		options: [12, 24],
		values: { authenticated: 12, guest: 24 },
	},
];

describe("updateDraft", () => {
	it("меняет значение выбранной аудитории и не мутирует черновик", () => {
		const next = updateDraft(settings, "shows.cardStyle", "guest", "poster");

		expect(next).not.toBe(settings);
		expect(next[0].values).toEqual({
			authenticated: "classic",
			guest: "poster",
		});
		expect(settings[0].values.guest).toBe("classic");
		expect(next[1]).toBe(settings[1]);
	});

	it("игнорирует неизвестное имя флага", () => {
		const next = updateDraft(settings, "unknown", "guest", "poster");

		expect(next).toEqual(settings);
	});

	it("игнорирует значение вне options", () => {
		const next = updateDraft(settings, "shows.cardStyle", "guest", "nope");

		expect(next).toEqual(settings);
	});
});
