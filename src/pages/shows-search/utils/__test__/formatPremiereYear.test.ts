import { describe, expect, it } from "vitest";

import { formatPremiereYear } from "../formatPremiereYear";

describe("formatPremiereYear", () => {
	it("берёт год из даты премьеры", () => {
		expect(formatPremiereYear("2020-01-01")).toBe("2020");
	});

	it("для отсутствующей даты отдаёт прочерк", () => {
		expect(formatPremiereYear(null)).toBe("—");
		expect(formatPremiereYear(undefined)).toBe("—");
	});
});
