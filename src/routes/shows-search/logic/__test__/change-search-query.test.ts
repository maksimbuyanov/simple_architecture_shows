import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { ApiError } from "~/libs/backend-client";
import {
	makePage,
	makeShow,
	resetStores,
} from "~/routes/shows-search/__test__/test-fixtures";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";

import { changeSearchQuery } from "../tasks/change-search-query";
import { fetchGenres } from "../tasks/fetch-genres";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));
vi.mock("~/routes/shows-search/tasks/search-shows", () => ({
	searchShows: vi.fn(),
}));
vi.mock("../tasks/fetch-genres", () => ({ fetchGenres: vi.fn() }));

const mockedSearch = vi.mocked(searchShows);
const mockedGenres = vi.mocked(fetchGenres);

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
	mockedSearch.mockResolvedValue({ ok: true, data: makePage([makeShow(1)]) });
	mockedGenres.mockResolvedValue({ ok: true, data: ["Drama", "Comedy"] });
});

describe("changeSearchQuery", () => {
	it("сначала грузит выдачу, потом жанры и сбрасывает фильтр", async () => {
		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).toHaveBeenCalledWith("dark", [], 1);
		expect(mockedGenres).toHaveBeenCalledWith("dark");
		expect([...genreStorage.genres.entries()]).toEqual([
			["Drama", false],
			["Comedy", false],
		]);
		expect(genreStorage.ready).toBe(true);
		expect(searchStorage.result?.items.map((show) => show.id)).toEqual([1]);
		expect(searchStorage.lastSuccessful?.queryKey).toBe("dark");
		expect(track).toHaveBeenCalledWith("searchExecuted", {
			query: "dark",
			page: 1,
			totalItems: 1,
		});
	});

	it("пустая выдача не сбрасывает жанры и не обновляет успешный поиск", async () => {
		genreStorage.genres = new Map([["Drama", true]]);
		mockedSearch.mockResolvedValue({ ok: true, data: makePage([]) });

		const result = await changeSearchQuery("qqqq");

		expect(result).toEqual({ ok: true, empty: true });
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(genreStorage.genres.get("Drama")).toBe(true);
		expect(genreStorage.ready).toBe(false);
		expect(searchStorage.result?.items).toEqual([]);
		expect(searchStorage.lastSuccessful).toBeNull();
		expect(track).toHaveBeenCalledWith("searchExecuted", {
			query: "qqqq",
			page: 1,
			totalItems: 0,
		});
	});

	it("возврат к успешному поиску не идёт в бекенд и сохраняет фильтр", async () => {
		await changeSearchQuery("dark");
		genreStorage.genres = new Map([["Drama", true]]);
		mockedSearch.mockResolvedValueOnce({ ok: true, data: makePage([]) });
		await changeSearchQuery("qqqq");

		mockedSearch.mockClear();
		mockedGenres.mockClear();

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(genreStorage.selected).toEqual(["Drama"]);
		expect(genreStorage.ready).toBe(true);
		expect(searchStorage.result?.items.map((show) => show.id)).toEqual([1]);
	});

	it("ошибка жанров скрывает строку и не обновляет успешный поиск", async () => {
		mockedGenres.mockResolvedValue({ ok: false, error: new ApiError("boom") });

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({
			ok: false,
			stage: "genres",
			error: new ApiError("boom"),
		});
		expect(searchStorage.result?.items.map((show) => show.id)).toEqual([1]);
		expect(genreStorage.ready).toBe(false);
		expect(searchStorage.lastSuccessful).toBeNull();
	});

	it("ошибка другого запроса не мешает вернуться к успешному поиску", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockResolvedValueOnce({
			ok: false,
			error: new ApiError("boom"),
		});
		await changeSearchQuery("bad");
		mockedSearch.mockClear();
		mockedGenres.mockClear();

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.result?.items.map((show) => show.id)).toEqual([1]);
	});

	it("пустая строка загружает каталог без жанров", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockClear();
		mockedGenres.mockClear();
		vi.mocked(track).mockClear();

		await changeSearchQuery("   ");

		expect(mockedSearch).toHaveBeenCalledWith("", [], 1);
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.query).toBe("");
		expect(genreStorage.ready).toBe(false);
		expect(searchStorage.lastSuccessful?.queryKey).toBe("dark");
		expect(track).not.toHaveBeenCalled();
	});
});
