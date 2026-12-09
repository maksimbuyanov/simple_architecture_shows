import { describe, expect, it } from "vitest";

import { RequestGuard } from "../request-guard";

describe("RequestGuard", () => {
	it("считает актуальным только последний запуск", () => {
		const guard = RequestGuard.create();

		const first = guard.begin();
		expect(guard.isCurrent(first)).toBe(true);

		const second = guard.begin();
		expect(guard.isCurrent(first)).toBe(false);
		expect(guard.isCurrent(second)).toBe(true);
	});

	it("нумерует запуски с единицы", () => {
		expect(RequestGuard.create().begin()).toBe(1);
	});
});
