import { describe, expect, it } from "vitest";

import { createLatestRequest } from "../createLatestRequest";

describe("createLatestRequest", () => {
	it("отменяет предыдущий запрос только в своей группе", () => {
		const beginShows = createLatestRequest();
		const beginDetails = createLatestRequest();

		const firstShows = beginShows();
		const details = beginDetails();
		const secondShows = beginShows();

		expect(firstShows.aborted).toBe(true);
		expect(secondShows.aborted).toBe(false);
		expect(details.aborted).toBe(false);
	});
});
