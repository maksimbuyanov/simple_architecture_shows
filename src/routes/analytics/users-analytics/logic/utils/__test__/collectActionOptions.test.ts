import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

import { collectActionOptions } from "../collectActionOptions";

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

describe("collectActionOptions", () => {
	it("собирает уникальные действия с количеством и сортирует по подписи", () => {
		const options = collectActionOptions([
			makeEvent("1", "pageView"),
			makeEvent("2", "pageView"),
			makeEvent("3", "searchExecuted"),
			makeEvent("4", "logout"),
		]);

		expect(options.map((option) => option.action)).toEqual([
			"searchExecuted",
			"logout",
			"pageView",
		]);
		expect(options.map((option) => option.count)).toEqual([1, 1, 2]);
	});
});
