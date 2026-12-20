import { afterEach, describe, expect, it, vi } from "vitest";

import {
	discoverShows,
	fetchGenres,
	fetchShowById,
	mapShow,
	searchShows,
} from "../client";
import type { TmdbTvDetails, TmdbTvSummary } from "../types";

function makeTv(overrides: Partial<TmdbTvSummary> = {}): TmdbTvSummary {
	return {
		id: 1,
		name: "Girls",
		genre_ids: [18, 35],
		overview: "A comedy about friendship.",
		poster_path: "/abc.jpg",
		vote_average: 8.2,
		vote_count: 100,
		first_air_date: "2012-04-15",
		...overrides,
	};
}

const GENRES = new Map<number, string>([
	[18, "Drama"],
	[35, "Comedy"],
]);

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("searchShows", () => {
	it("ищет по названию с нативной пагинацией", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({
				page: 2,
				results: [makeTv()],
				total_pages: 3,
				total_results: 45,
			}),
		});
		vi.stubGlobal("fetch", fetchMock);

		const page = await searchShows("girls", 2);

		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining("/search/tv?query=girls&page=2&api_key="),
		);
		expect(page.results).toHaveLength(1);
		expect(page.total_results).toBe(45);
	});

	it("кидает ошибку на не-2xx ответ", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({ ok: false, status: 401 }),
		);

		await expect(searchShows("girls", 1)).rejects.toThrow(
			"TMDB request failed: 401",
		);
	});
});

describe("discoverShows", () => {
	it("запрашивает популярные сериалы с нативной пагинацией", async () => {
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => ({
				page: 1,
				results: [makeTv()],
				total_pages: 2,
				total_results: 25,
			}),
		});
		vi.stubGlobal("fetch", fetchMock);

		const page = await discoverShows(1);

		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining(
				"/discover/tv?sort_by=popularity.desc&page=1&api_key=",
			),
		);
		expect(page.total_results).toBe(25);
	});
});

describe("fetchGenres", () => {
	it("возвращает список жанров id → название", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn().mockResolvedValue({
				ok: true,
				json: async () => ({
					genres: [
						{ id: 18, name: "Drama" },
						{ id: 35, name: "Comedy" },
					],
				}),
			}),
		);

		const genres = await fetchGenres();

		expect(genres).toEqual([
			{ id: 18, name: "Drama" },
			{ id: 35, name: "Comedy" },
		]);
	});
});

describe("fetchShowById", () => {
	it("запрашивает детали шоу по id", async () => {
		const details: TmdbTvDetails = {
			id: 7,
			name: "Show 7",
			genres: [{ id: 18, name: "Drama" }],
			overview: "Overview",
			poster_path: null,
			vote_average: 7.5,
			vote_count: 10,
			first_air_date: "2020-01-01",
			status: "Returning Series",
		};
		const fetchMock = vi.fn().mockResolvedValue({
			ok: true,
			json: async () => details,
		});
		vi.stubGlobal("fetch", fetchMock);

		const show = await fetchShowById(7);

		expect(fetchMock).toHaveBeenCalledWith(
			expect.stringContaining("/tv/7?api_key="),
		);
		expect(show).toEqual(details);
	});
});

describe("mapShow", () => {
	it("маппит выдачу search/discover: жанры из id, статуса нет", () => {
		const show = mapShow(makeTv(), GENRES);

		expect(show).toMatchObject({
			id: 1,
			name: "Girls",
			genres: ["Drama", "Comedy"],
			summary: "A comedy about friendship.",
			image: {
				medium: "https://image.tmdb.org/t/p/w342/abc.jpg",
				original: "https://image.tmdb.org/t/p/original/abc.jpg",
			},
			rating: { average: 8.2 },
			premiered: "2012-04-15",
			status: "",
		});
	});

	it("скрывает рейтинг, когда голосов нет", () => {
		const show = mapShow(makeTv({ vote_average: 0, vote_count: 0 }), GENRES);

		expect(show.rating.average).toBeNull();
	});

	it("маппит детальный ответ: жанры объектами и статус", () => {
		const details: TmdbTvDetails = {
			id: 1,
			name: "Girls",
			genres: [
				{ id: 18, name: "Drama" },
				{ id: 35, name: "Comedy" },
			],
			overview: "A comedy about friendship.",
			poster_path: "/abc.jpg",
			vote_average: 8.2,
			vote_count: 100,
			first_air_date: "2012-04-15",
			status: "Ended",
		};

		const show = mapShow(details, new Map());

		expect(show.genres).toEqual(["Drama", "Comedy"]);
		expect(show.status).toBe("Ended");
	});
});
