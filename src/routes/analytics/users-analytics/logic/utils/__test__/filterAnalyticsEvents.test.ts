import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

import { filterAnalyticsEvents } from "../filterAnalyticsEvents";

function makeEvent(
	id: string,
	occurredAt: number,
	action: AnalyticsEvent["action"] = "pageView",
): AnalyticsEvent {
	return {
		id,
		userId: "user@example.com",
		browserId: "anon-1",
		tabId: "tab-1",
		tabVersion: 1,
		occurredAt,
		action,
	};
}

const noHidden = new Set<AnalyticsEvent["action"]>();

describe("filterAnalyticsEvents", () => {
	it("без ограничений возвращает все события", () => {
		const events = [makeEvent("1", 1000), makeEvent("2", 2000)];

		const result = filterAnalyticsEvents(events, {
			fromTime: "",
			toTime: "",
			hiddenActions: noHidden,
		});

		expect(result.map((event) => event.id)).toEqual(["1", "2"]);
	});

	it("ограничивает события диапазоном «от/до» включительно по минуте", () => {
		const base = new Date("2026-01-01T10:00:00").getTime();
		const events = [
			makeEvent("before", base - 1),
			makeEvent("start", base),
			makeEvent("inside", base + 30_000),
			makeEvent("next-minute", base + 60_000),
		];

		const result = filterAnalyticsEvents(events, {
			fromTime: "2026-01-01T10:00",
			toTime: "2026-01-01T10:00",
			hiddenActions: noHidden,
		});

		expect(result.map((event) => event.id)).toEqual(["start", "inside"]);
	});

	it("скрывает выбранные типы действий", () => {
		const events = [
			makeEvent("1", 1000, "pageView"),
			makeEvent("2", 2000, "searchExecuted"),
		];

		const result = filterAnalyticsEvents(events, {
			fromTime: "",
			toTime: "",
			hiddenActions: new Set(["pageView"]),
		});

		expect(result.map((event) => event.id)).toEqual(["2"]);
	});
});
