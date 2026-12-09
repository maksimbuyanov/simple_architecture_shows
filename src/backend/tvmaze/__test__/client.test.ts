import { afterEach, describe, expect, it, vi } from "vitest";

import { searchShows } from "../client";

const TVMAZE_SHOW = {
	id: 1,
	name: "Girls",
	genres: ["Drama"],
	summary: null,
	image: null,
	rating: { average: null },
	premiered: null,
	status: "Ended",
};

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("searchShows", () => {
	it("ищет по названию через индекс каталога /shows?q=", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => [TVMAZE_SHOW],
		});
		vi.stubGlobal("fetch", fetchMock);

		const shows = await searchShows("girls");

		expect(fetchMock).toHaveBeenCalledWith(
			"https://api.tvmaze.com/shows?q=girls",
		);
		expect(shows).toHaveLength(1);
		expect(shows[0]).toMatchObject({ id: 1, name: "Girls" });
	});

	it("кидает ошибку на не-2xx ответ", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ ok: false, status: 500 }),
		);

		await expect(searchShows("girls")).rejects.toThrow(
			"TVmaze request failed: 500",
		);
	});
});
