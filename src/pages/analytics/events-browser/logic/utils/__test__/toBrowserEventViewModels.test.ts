import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

import { toBrowserEventViewModels } from "../toBrowserEventViewModels";

function makeEvent(overrides: Partial<AnalyticsEvent> = {}): AnalyticsEvent {
	return {
		id: "1",
		userId: "user@example.com",
		browserId: "browser-1234567890",
		tabId: "tab-1234567890",
		tabVersion: 1,
		occurredAt: 1000,
		action: "pageView",
		...overrides,
	};
}

describe("toBrowserEventViewModels", () => {
	it("показывает пользователя, браузер, вкладку и признак основного действия", () => {
		const views = toBrowserEventViewModels([
			makeEvent({ id: "1", action: "pageView" }),
			makeEvent({
				id: "2",
				action: "flagChanged",
				userId: null,
				browserId: "browser-anon",
				tabId: "tab-anon",
			}),
		]);

		expect(views[0]).toMatchObject({
			id: "1",
			isMain: true,
			user: "user@example.com",
		});
		expect(views[0].browser).toContain("browser");
		expect(views[0].tab).toContain("tab");
		expect(views[1]).toMatchObject({
			id: "2",
			isMain: false,
			user: "Аноним",
		});
	});
});
