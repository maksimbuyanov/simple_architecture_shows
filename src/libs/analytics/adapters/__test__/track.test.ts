import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";
import { buildEvent } from "~/libs/analytics/core/build-event";

import { analyticsBuffer, setUserResolver } from "../analytics-runtime";
import { track } from "../track";

vi.mock("~/libs/analytics/core/build-event", () => ({ buildEvent: vi.fn() }));

const mockedBuildEvent = vi.mocked(buildEvent);

function makeEvent(): AnalyticsEvent {
	return {
		id: "e1",
		userId: null,
		browserId: "browser-1",
		tabId: "tab-1",
		tabVersion: 1,
		occurredAt: 1,
		action: "pageView",
	};
}

beforeEach(() => {
	vi.clearAllMocks();
	setUserResolver(() => null);
});

describe("track", () => {
	it("кладёт собранное событие в буфер и берёт userId из резолвера", () => {
		const event = makeEvent();
		mockedBuildEvent.mockReturnValue(event);
		setUserResolver(() => "user@example.com");
		const before = analyticsBuffer.size();

		track("pageView", { path: "/" });

		expect(mockedBuildEvent).toHaveBeenCalledWith({
			action: "pageView",
			data: { path: "/" },
			userId: "user@example.com",
		});
		expect(analyticsBuffer.size()).toBe(before + 1);
	});

	it("не бросает, если сборка события упала", () => {
		mockedBuildEvent.mockImplementation(() => {
			throw new Error("boom");
		});
		const before = analyticsBuffer.size();

		expect(() => track("pageView")).not.toThrow();
		expect(analyticsBuffer.size()).toBe(before);
	});
});
