import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "~/backend/contract/entities";
import {
	getFreshPayload,
	getPayload,
	setPayload,
} from "~/backend/repository/cache-repository";
import {
	discoverShows,
	fetchGenres,
	fetchShowById,
	searchShows,
} from "~/backend/tmdb/client";
import type { TmdbPage, TmdbTvSummary } from "~/backend/tmdb/types";

import { getGenres, getShows, resolveShow } from "../shows-service";

vi.mock("~/backend/repository/cache-repository", () => ({
	getFreshPayload: vi.fn(),
	setPayload: vi.fn(),
	getPayload: vi.fn(),
}));

vi.mock("~/backend/tmdb/client", async (importOriginal) => {
	const actual = await importOriginal<typeof import("~/backend/tmdb/client")>();
	return {
		...actual,
		searchShows: vi.fn(),
		discoverShows: vi.fn(),
		fetchGenres: vi.fn(),
		fetchShowById: vi.fn(),
	};
});

const mockedGetFresh = vi.mocked(getFreshPayload);
const mockedSet = vi.mocked(setPayload);
const mockedGetPayload = vi.mocked(getPayload);
const mockedSearch = vi.mocked(searchShows);
const mockedDiscover = vi.mocked(discoverShows);
const mockedFetchGenres = vi.mocked(fetchGenres);
const mockedFetchById = vi.mocked(fetchShowById);

const GENRES = [
	{ id: 18, name: "Drama" },
	{ id: 35, name: "Comedy" },
];

function makeTv(id: number, genreIds: number[] = []): TmdbTvSummary {
	return {
		id,
		name: `Show ${id}`,
		genre_ids: genreIds,
		overview: "",
		poster_path: null,
		vote_average: 0,
		vote_count: 0,
		first_air_date: "2020-01-01",
	};
}

const manyTv = (count: number, offset = 0): TmdbTvSummary[] =>
	Array.from({ length: count }, (_, i) => makeTv(offset + i));

function makePage(
	results: TmdbTvSummary[],
	totalResults = results.length,
	totalPages = 1,
): TmdbPage<TmdbTvSummary> {
	return {
		page: 1,
		results,
		total_pages: totalPages,
		total_results: totalResults,
	};
}

function makeShow(id: number, genres: string[] = []): Show {
	return {
		id,
		name: `Show ${id}`,
		genres,
		summary: null,
		image: null,
		rating: { average: null },
		premiered: null,
		status: "",
	};
}

beforeEach(() => {
	vi.clearAllMocks();
	mockedGetFresh.mockResolvedValue(null);
	mockedSet.mockResolvedValue(undefined);
	mockedGetPayload.mockResolvedValue(null);
	mockedFetchGenres.mockResolvedValue(GENRES);
});

describe("getShows — режим каталога", () => {
	it("вырезает окно из 20-элементной страницы TMDB", async () => {
		mockedDiscover.mockResolvedValue(makePage(manyTv(20), 40, 2));

		const result = await getShows({ page: 1, pageSize: 12 });

		expect(mockedDiscover).toHaveBeenCalledWith(1);
		expect(result.items.map((show) => show.id)).toEqual(
			manyTv(12).map((show) => show.id),
		);
		expect(result.totalItems).toBe(40);
		expect(result.totalPages).toBe(4);
		expect(result.hasNext).toBe(true);
	});

	it("добирает из следующей страницы TMDB, чтобы окно было полным", async () => {
		mockedDiscover.mockImplementation((page) =>
			Promise.resolve(makePage(manyTv(20, (page - 1) * 20), 40, 2)),
		);

		const result = await getShows({ page: 2, pageSize: 12 });

		expect(mockedDiscover).toHaveBeenCalledWith(1);
		expect(mockedDiscover).toHaveBeenCalledWith(2);
		expect(result.items.map((show) => show.id)).toEqual(
			manyTv(12, 12).map((show) => show.id),
		);
		expect(result.totalItems).toBe(40);
	});

	it("возвращает hasNext=false на последней странице каталога", async () => {
		mockedDiscover.mockImplementation((page) =>
			page === 1
				? Promise.resolve(makePage(manyTv(10)))
				: Promise.resolve(makePage([])),
		);

		const result = await getShows({ page: 1, pageSize: 12 });

		expect(result.items).toHaveLength(10);
		expect(result.totalPages).toBe(1);
		expect(result.hasNext).toBe(false);
	});
});

describe("getShows — режим поиска", () => {
	it("ищет с нативной пагинацией, когда жанры не выбраны", async () => {
		mockedSearch.mockResolvedValue(makePage(manyTv(20), 230, 12));

		const result = await getShows({ query: "girls", page: 1, pageSize: 12 });

		expect(mockedSearch).toHaveBeenCalledWith("girls", 1);
		expect(result.items).toHaveLength(12);
		expect(result.totalItems).toBe(230);
		expect(result.totalPages).toBe(20);
		expect(result.hasNext).toBe(true);
	});

	it("возвращает пустую выдачу при total_results = 0", async () => {
		mockedSearch.mockResolvedValue(makePage([], 0, 0));

		const result = await getShows({ query: "nothing", page: 1, pageSize: 12 });

		expect(result.items).toEqual([]);
		expect(result.totalItems).toBe(0);
		expect(result.totalPages).toBe(1);
		expect(result.hasNext).toBe(false);
	});

	it("добирает поисковую выдачу из следующей страницы TMDB", async () => {
		mockedSearch.mockImplementation((_query, page) =>
			Promise.resolve(makePage(manyTv(20, (page - 1) * 20), 40, 2)),
		);

		const result = await getShows({ query: "test", page: 2, pageSize: 12 });

		expect(mockedSearch).toHaveBeenCalledWith("test", 1);
		expect(mockedSearch).toHaveBeenCalledWith("test", 2);
		expect(result.items.map((show) => show.id)).toEqual(
			manyTv(12, 12).map((show) => show.id),
		);
	});

	it("фильтрует по жанрам полную выдачу поиска", async () => {
		mockedSearch.mockResolvedValue(
			makePage([makeTv(1, [18]), makeTv(2, [35]), makeTv(3, [18])]),
		);

		const result = await getShows({
			query: "test",
			genres: ["Drama"],
			page: 1,
			pageSize: 1,
		});

		expect(result.items.map((show) => show.id)).toEqual([1]);
		expect(result.totalItems).toBe(2);
		expect(result.totalPages).toBe(2);
		expect(result.hasNext).toBe(true);
	});

	it("фильтрует по жанрам выдачу из нескольких страниц поиска", async () => {
		mockedSearch.mockImplementation((_query, page) =>
			Promise.resolve(
				page === 1
					? makePage([makeTv(1, [18]), makeTv(2, [35])], 4, 2)
					: makePage([makeTv(3, [18]), makeTv(4, [35])], 4, 2),
			),
		);

		const result = await getShows({
			query: "test",
			genres: ["Drama"],
			page: 1,
			pageSize: 10,
		});

		expect(mockedSearch).toHaveBeenCalledWith("test", 1);
		expect(mockedSearch).toHaveBeenCalledWith("test", 2);
		expect(result.items.map((show) => show.id)).toEqual([1, 3]);
		expect(result.totalItems).toBe(2);
		expect(result.totalPages).toBe(1);
	});

	it("при свежем кеше не ходит в TMDB", async () => {
		mockedGetFresh.mockImplementation(async (key: string) => {
			if (key === "tmdb:genre-names") {
				return new Map(GENRES.map((genre) => [genre.id, genre.name]));
			}
			if (key === "tmdb:search:test:1") {
				return {
					items: Array.from({ length: 12 }, (_, i) => makeShow(i)),
					totalResults: 12,
				};
			}
			return null;
		});

		const result = await getShows({ query: "Test", pageSize: 12 });

		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedFetchGenres).not.toHaveBeenCalled();
		expect(result.items).toHaveLength(12);
		expect(result.totalItems).toBe(12);
	});
});

describe("getGenres", () => {
	it("возвращает уникальные жанры в порядке первого появления", async () => {
		mockedSearch.mockResolvedValue(
			makePage([makeTv(1, [18, 35]), makeTv(2, [35])]),
		);

		const genres = await getGenres({ query: "test" });

		expect(genres).toEqual(["Drama", "Comedy"]);
	});

	it("собирает жанры из нескольких страниц выдачи", async () => {
		mockedSearch.mockImplementation((_query, page) =>
			Promise.resolve(
				page === 1
					? makePage([makeTv(1, [18])], 2, 2)
					: makePage([makeTv(2, [35])], 2, 2),
			),
		);

		const genres = await getGenres({ query: "test" });

		expect(genres).toEqual(["Drama", "Comedy"]);
	});

	it("перебирает не больше 25 страниц выдачи", async () => {
		mockedSearch.mockImplementation((_query, page) =>
			Promise.resolve(makePage([makeTv(page, [18])], 5000, 100)),
		);

		const genres = await getGenres({ query: "broad" });

		expect(genres).toEqual(["Drama"]);
		expect(mockedSearch).toHaveBeenCalledTimes(25);
		expect(mockedSearch).not.toHaveBeenCalledWith("broad", 26);
	});

	it("для пустого query не ходит ни в кэш, ни в TMDB", async () => {
		await expect(getGenres({ query: "   " })).resolves.toEqual([]);

		expect(mockedGetFresh).not.toHaveBeenCalled();
		expect(mockedSearch).not.toHaveBeenCalled();
	});
});

describe("resolveShow", () => {
	it("при промахе кеша догружает детали из TMDB и индексирует", async () => {
		mockedFetchById.mockResolvedValue({
			id: 7,
			name: "Show 7",
			genres: [{ id: 18, name: "Drama" }],
			overview: "",
			poster_path: null,
			vote_average: 0,
			vote_count: 0,
			first_air_date: "2020-01-01",
			status: "Ended",
		});

		const show = await resolveShow(7);

		expect(mockedFetchById).toHaveBeenCalledWith(7);
		expect(show).toMatchObject({ id: 7, genres: ["Drama"], status: "Ended" });
	});

	it("возвращает шоу из индекса кеша без запроса в TMDB", async () => {
		mockedGetPayload.mockResolvedValue(makeShow(7, ["Drama"]));

		const show = await resolveShow(7);

		expect(show).toEqual(makeShow(7, ["Drama"]));
		expect(mockedFetchById).not.toHaveBeenCalled();
	});

	it("возвращает null, если TMDB не отдал шоу", async () => {
		mockedFetchById.mockRejectedValue(new Error("TMDB request failed: 404"));

		await expect(resolveShow(99)).resolves.toBeNull();
	});
});
