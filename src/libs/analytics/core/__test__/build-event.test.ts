// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { buildEvent } from "../build-event";

describe("buildEvent", () => {
	it("собирает событие с идентификаторами вкладки и временем", () => {
		const event = buildEvent({
			action: "searchExecuted",
			data: { query: "dark" },
			userId: "user@example.com",
		});

		expect(event.action).toBe("searchExecuted");
		expect(event.userId).toBe("user@example.com");
		expect(event.data).toEqual({ query: "dark" });
		expect(event.id).toBeTruthy();
		expect(event.browserId).toBeTruthy();
		expect(event.tabId).toBeTruthy();
		expect(event.tabVersion).toBeGreaterThanOrEqual(1);
		expect(typeof event.occurredAt).toBe("number");
	});

	it("без data не добавляет поле data", () => {
		const event = buildEvent({ action: "logout", userId: null });

		expect(event.userId).toBeNull();
		expect(event.data).toBeUndefined();
	});
});
