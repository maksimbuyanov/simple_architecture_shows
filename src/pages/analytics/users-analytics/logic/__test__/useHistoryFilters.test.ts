// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { AnalyticsEvent } from "~/backend/contract/entities";

import { useHistoryFilters } from "../useHistoryFilters";

function makeEvent(
	id: string,
	occurredAt: number,
	action: AnalyticsEvent["action"],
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

describe("useHistoryFilters", () => {
	it("скрывает отмеченное действие, считает активность фильтров и сбрасывается", () => {
		const events = [
			makeEvent("1", 1000, "pageView"),
			makeEvent("2", 2000, "searchExecuted"),
		];
		const { result } = renderHook(() => useHistoryFilters(events));

		expect(result.current.filteredEvents).toHaveLength(2);
		expect(result.current.hasActiveFilters).toBe(false);
		expect(result.current.actionOptions.every((option) => option.checked)).toBe(
			true,
		);

		act(() => {
			result.current.actionOptions
				.find((option) => option.action === "pageView")
				?.onToggle();
		});
		expect(result.current.filteredEvents.map((event) => event.id)).toEqual([
			"2",
		]);
		expect(result.current.hiddenActions.has("pageView")).toBe(true);
		expect(result.current.hasActiveFilters).toBe(true);
		expect(
			result.current.actionOptions.find(
				(option) => option.action === "pageView",
			)?.checked,
		).toBe(false);

		act(() => {
			result.current.onResetFilters();
		});
		expect(result.current.filteredEvents).toHaveLength(2);
		expect(result.current.hasActiveFilters).toBe(false);
	});
});
