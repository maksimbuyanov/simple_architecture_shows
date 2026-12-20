import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

import { toEventViewModels } from "../toEventViewModels";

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

describe("toEventViewModels", () => {
	it("помечает основные действия", () => {
		const views = toEventViewModels([
			makeEvent("1", "pageView"),
			makeEvent("2", "flagChanged"),
		]);

		expect(views.map((view) => view.isMain)).toEqual([true, false]);
	});
});
