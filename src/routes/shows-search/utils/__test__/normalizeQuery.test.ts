import { describe, expect, it } from "vitest";

import { normalizeQuery } from "../normalizeQuery";

describe("normalizeQuery", () => {
	it("обрезает пробелы и приводит к нижнему регистру", () => {
		expect(normalizeQuery("  Murder ")).toBe("murder");
	});
});
