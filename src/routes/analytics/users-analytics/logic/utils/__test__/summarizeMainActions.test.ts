import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

import { summarizeMainActions } from "../summarizeMainActions";

function makeEvent(
	id: string,
	action: AnalyticsEvent["action"],
): AnalyticsEvent {
	return {
		id,
		userId: "user@example.com",
		browserId: "anon-1",
		tabId: "tab-1",
		tabVersion: 1,
		occurredAt: 1000,
		action,
	};
}

describe("summarizeMainActions", () => {
	it("считает перечисленные действия и игнорирует остальные", () => {
		const events = [
			makeEvent("1", "pageView"),
			makeEvent("2", "pageView"),
			makeEvent("3", "searchExecuted"),
			makeEvent("4", "logout"),
			makeEvent("5", "flagChanged"),
		];

		const stats = summarizeMainActions(events);

		expect(stats.map((stat) => stat.action)).toEqual([
			"pageView",
			"searchExecuted",
			"favoriteAdded",
			"favoriteRemoved",
			"loginSucceeded",
			"logout",
		]);
		expect(stats.map((stat) => stat.count)).toEqual([2, 1, 0, 0, 0, 1]);
	});
});
