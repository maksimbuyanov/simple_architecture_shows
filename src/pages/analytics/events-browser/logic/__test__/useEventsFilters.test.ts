// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { AnalyticsUserSummary } from "~/backend/contract/entities";

import { useEventsFilters } from "../useEventsFilters";

function makeSummary(
	overrides: Partial<AnalyticsUserSummary>,
): AnalyticsUserSummary {
	return {
		groupKey: "user:a@example.com",
		kind: "authenticated",
		email: "a@example.com",
		browserId: null,
		eventCount: 1,
		firstActivityAt: 1,
		lastActivityAt: 1,
		sessionCount: 1,
		...overrides,
	};
}

const users: AnalyticsUserSummary[] = [
	makeSummary({}),
	makeSummary({
		groupKey: "user:b@example.com",
		email: "b@example.com",
	}),
	makeSummary({
		groupKey: "anonymous:browser-1",
		kind: "anonymous",
		email: null,
		browserId: "browser-1",
	}),
];

describe("useEventsFilters", () => {
	it("готовит опции пользователей и сбрасывает фильтры", () => {
		const { result } = renderHook(() => useEventsFilters(users));

		expect(result.current.userOptions).toEqual([
			{ value: "", label: "Все пользователи" },
			{ value: "a@example.com", label: "a@example.com" },
			{ value: "b@example.com", label: "b@example.com" },
		]);
		expect(result.current.hasActiveFilters).toBe(false);

		act(() => {
			result.current.onChangeAction("pageView");
			result.current.onChangeOrder("asc");
		});
		expect(result.current.filters.action).toBe("pageView");
		expect(result.current.filters.order).toBe("asc");
		expect(result.current.hasActiveFilters).toBe(true);

		act(() => {
			result.current.onResetFilters();
		});
		expect(result.current.filters.action).toBe("");
		expect(result.current.hasActiveFilters).toBe(false);
	});
});
