import { describe, expect, it } from "vitest";

import type { AnalyticsUserSummary } from "~/backend/contract/entities";

import { formatUserLabel } from "../formatUserLabel";

function makeUser(
	overrides: Partial<AnalyticsUserSummary>,
): AnalyticsUserSummary {
	return {
		groupKey: "user:user@example.com",
		kind: "authenticated",
		email: "user@example.com",
		browserId: null,
		eventCount: 1,
		firstActivityAt: 1,
		lastActivityAt: 1,
		sessionCount: 1,
		...overrides,
	};
}

describe("formatUserLabel", () => {
	it("для авторизованного показывает email", () => {
		expect(formatUserLabel(makeUser({}))).toBe("user@example.com");
	});

	it("для анонима показывает короткий browserId", () => {
		const user = makeUser({
			groupKey: "anonymous:abcdef1234567890",
			kind: "anonymous",
			email: null,
			browserId: "abcdef1234567890",
		});

		expect(formatUserLabel(user)).toBe("Аноним · abcdef12");
	});
});
