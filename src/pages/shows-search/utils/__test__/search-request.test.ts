import { describe, expect, it } from "vitest";

import { beginSearchRequest } from "../search-request";

describe("beginSearchRequest", () => {
	it("отменяет предыдущий запрос при начале нового", () => {
		const first = beginSearchRequest();
		const second = beginSearchRequest();

		expect(first.aborted).toBe(true);
		expect(second.aborted).toBe(false);
	});
});
