import { describe, expect, it } from "vitest";

import type { EventsFilterState } from "~/routes/analytics/events-browser/utils/types";

import { buildEventsQuery } from "../buildEventsQuery";

const base: EventsFilterState = {
	action: "",
	userId: "",
	browserId: "",
	tabId: "",
	fromTime: "",
	toTime: "",
	order: "desc",
};

describe("buildEventsQuery", () => {
	it("без фильтров отдаёт только сортировку", () => {
		expect(buildEventsQuery(base)).toEqual({ order: "desc" });
	});

	it("переносит фильтры и обрезает пробелы у идентификаторов", () => {
		const query = buildEventsQuery({
			...base,
			action: "errorShown",
			userId: "user@example.com",
			browserId: " browser-1 ",
			tabId: " tab-1 ",
			order: "asc",
		});

		expect(query).toEqual({
			order: "asc",
			action: "errorShown",
			userId: "user@example.com",
			browserId: "browser-1",
			tabId: "tab-1",
		});
	});

	it("преобразует datetime-local в диапазон с включённой минутой конца", () => {
		const start = new Date("2026-01-01T10:00:00").getTime();
		const query = buildEventsQuery({
			...base,
			fromTime: "2026-01-01T10:00",
			toTime: "2026-01-01T10:01",
		});

		expect(query.from).toBe(start);
		expect(query.to).toBe(start + 60_000 + 59_999);
	});
});
