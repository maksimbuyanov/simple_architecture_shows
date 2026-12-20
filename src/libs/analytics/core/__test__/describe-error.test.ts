import { describe, expect, it } from "vitest";

import { describeError } from "../describe-error";

describe("describeError", () => {
	it("возвращает сообщение Error", () => {
		expect(describeError(new Error("boom"))).toBe("boom");
	});

	it("возвращает строку как есть", () => {
		expect(describeError("bad")).toBe("bad");
	});

	it("сериализует объект и не падает на undefined", () => {
		expect(describeError({ code: 42 })).toBe('{"code":42}');
		expect(describeError(undefined)).toBe("undefined");
	});
});
