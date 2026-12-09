import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "~/backend/contract/entities";
import {
	getFreshPayload,
	setPayload,
} from "~/backend/repository/cache-repository";
import { fetchShowsPage, searchShows } from "~/backend/tvmaze/client";

import { getGenres, getShows } from "../shows-service";

vi.mock("~/backend/repository/cache-repository", () => ({
	getFreshPayload: vi.fn(),
	setPayload: vi.fn(),
}));

vi.mock("~/backend/tvmaze/client", () => ({
	fetchShowsPage: vi.fn(),
	searchShows: vi.fn(),
}));

const mockedGetFresh = vi.mocked(getFreshPayload);
const mockedSet = vi.mocked(setPayload);
const mockedSearch = vi.mocked(searchShows);
const mockedFetchPage = vi.mocked(fetchShowsPage);

function makeShow(id: number, genres: string[] = []): Show {
	return {
		id,
		name: `Show ${id}`,
		genres,
		summary: null,
		image: null,
		rating: { average: null },
		premiered: null,
		status: "Running",
	};
}

const manyShows = (count: number, offset = 0): Show[] =>
	Array.from({ length: count }, (_, i) => makeShow(offset + i));

beforeEach(() => {
	vi.clearAllMocks();
	mockedGetFresh.mockResolvedValue(null);
	mockedSet.mockResolvedValue(undefined);
});

describe("getShows — режим поиска", () => {
	it("фильтрует по жанрам и режет выдачу на страницы", async () => {
		mockedSearch.mockResolvedValue([
			makeShow(1, ["Drama"]),
			makeShow(2, ["Comedy"]),
			makeShow(3, ["Drama"]),
		]);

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

	it("пагинирует всю выдачу /shows?q= по 12 в странице", async () => {
		mockedSearch.mockResolvedValue(manyShows(230));

		const first = await getShows({ query: "girls", page: 1, pageSize: 12 });
		expect(first.items).toHaveLength(12);
		expect(first.totalItems).toBe(230);
		expect(first.totalPages).toBe(20);
		expect(first.hasNext).toBe(true);

		const last = await getShows({ query: "girls", page: 20, pageSize: 12 });
		expect(last.items).toHaveLength(2);
		expect(last.hasNext).toBe(false);
	});

	it("при свежем кеше не ходит в TVmaze", async () => {
		const cached = [makeShow(1)];
		mockedGetFresh.mockResolvedValue(cached);

		const result = await getShows({ query: "Test" });

		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedSet).not.toHaveBeenCalled();
		expect(result.items).toEqual(cached);
	});

	it("при промахе кеша идёт в TVmaze и обновляет кеш", async () => {
		mockedSearch.mockResolvedValue([makeShow(1)]);

		await getShows({ query: "Breaking Bad" });

		expect(mockedGetFresh).toHaveBeenCalledWith(
			"tvmaze:shows-by-name:breaking bad",
		);
		expect(mockedSearch).toHaveBeenCalledWith("Breaking Bad");
		expect(mockedSet).toHaveBeenCalledWith(
			"tvmaze:shows-by-name:breaking bad",
			[makeShow(1)],
		);
	});
});

describe("getShows — режим каталога", () => {
	it("вырезает окно из 250-элементной страницы TVmaze", async () => {
		mockedFetchPage.mockResolvedValue(manyShows(250));

		const result = await getShows({ page: 2, pageSize: 20 });

		expect(mockedFetchPage).toHaveBeenCalledWith(0);
		expect(result.items.map((show) => show.id)).toEqual(
			manyShows(20, 20).map((show) => show.id),
		);
		expect(result.totalItems).toBeNull();
		expect(result.hasNext).toBe(true);
	});

	it("добирает из следующей страницы TVmaze, чтобы окно было полным", async () => {
		mockedFetchPage.mockImplementation((page) =>
			Promise.resolve(manyShows(250, page * 250)),
		);

		// pageSize 200, page 2 → offset 200 внутри страницы 0: там только 50 шоу
		const result = await getShows({ page: 2, pageSize: 200 });

		expect(mockedFetchPage).toHaveBeenCalledWith(0);
		expect(mockedFetchPage).toHaveBeenCalledWith(1);
		expect(result.items).toHaveLength(200);
		expect(result.items[0].id).toBe(200);
		expect(result.items[199].id).toBe(399);
	});

	it("возвращает hasNext=false на неполном окне (конец каталога)", async () => {
		mockedFetchPage.mockImplementation((page) =>
			page === 0 ? Promise.resolve(manyShows(10)) : Promise.resolve([]),
		);

		const result = await getShows({ page: 1, pageSize: 20 });

		expect(result.items).toHaveLength(10);
		expect(result.hasNext).toBe(false);
	});
});

describe("getGenres", () => {
	it("возвращает уникальные жанры в порядке первого появления", async () => {
		mockedGetFresh.mockResolvedValue([
			makeShow(1, ["Drama", "Comedy"]),
			makeShow(2, ["Comedy", "Sci-Fi"]),
		]);

		const genres = await getGenres({ query: "test" });

		expect(genres).toEqual(["Drama", "Comedy", "Sci-Fi"]);
	});

	it("для пустого query не ходит ни в кэш, ни в TVmaze", async () => {
		await expect(getGenres({ query: "   " })).resolves.toEqual([]);

		expect(mockedGetFresh).not.toHaveBeenCalled();
		expect(mockedSearch).not.toHaveBeenCalled();
	});
});
