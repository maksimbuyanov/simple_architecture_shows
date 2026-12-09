import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { changeGenreFilter } from "../tasks/change-genre-filter";
import { changeSearchQuery } from "../tasks/change-search-query";
import { fetchGenres } from "../tasks/fetch-genres";
import { searchShows } from "../tasks/search-shows";
import { makePage, makeShow, resetStores } from "./test-fixtures";

vi.mock("../tasks/search-shows", () => ({ searchShows: vi.fn() }));
vi.mock("../tasks/fetch-genres", () => ({ fetchGenres: vi.fn() }));

const mockedSearch = vi.mocked(searchShows);
const mockedGenres = vi.mocked(fetchGenres);

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
	mockedSearch.mockResolvedValue({ ok: true, data: makePage([makeShow(1)]) });
	mockedGenres.mockResolvedValue({ ok: true, data: ["Drama", "Comedy"] });
});

describe("changeGenreFilter", () => {
	it("применяет жанр, грузит первую страницу и обновляет снимок", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(2)]),
		});

		const result = await changeGenreFilter("Drama", true, true);

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).toHaveBeenCalledWith("dark", ["Drama"], 1);
		expect(genreStorage.selected).toEqual(["Drama"]);
		expect(searchStorage.result?.items[0].id).toBe(2);
		expect(searchStorage.lastSuccessful?.result?.items[0].id).toBe(2);
	});

	it("при ошибке откатывает выбор и оставляет прежнюю выдачу", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockResolvedValueOnce({
			ok: false,
			error: new ApiError("boom"),
		});

		const result = await changeGenreFilter("Drama", true, true);

		expect(result).toEqual({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		expect(genreStorage.genres.get("Drama")).toBe(false);
		expect(searchStorage.result?.items[0].id).toBe(1);
	});

	it("сброс «Все» снимает отметки", async () => {
		await changeSearchQuery("dark");
		await changeGenreFilter("Drama", true, true);

		const result = await changeGenreFilter(null, false, true);

		expect(result).toEqual({ ok: true });
		expect(genreStorage.selected).toEqual([]);
	});
});
