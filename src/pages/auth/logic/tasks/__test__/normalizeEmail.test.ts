import { describe, expect, it } from "vitest";

import { normalizeEmail } from "../login/normalizeEmail";

describe("normalizeEmail", () => {
	it("обрезает пробелы и приводит к нижнему регистру", () => {
		expect(normalizeEmail("  User@Example.COM ")).toBe("user@example.com");
	});
});
