import { describe, expect, it } from "vitest";

import { stripHtml } from "../strip-html";

describe("stripHtml", () => {
	it("удаляет html-теги", () => {
		expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("Hello world");
	});

	it("для null отдаёт пустую строку", () => {
		expect(stripHtml(null)).toBe("");
	});

	it("для пустой строки отдаёт пустую строку", () => {
		expect(stripHtml("")).toBe("");
	});
});
