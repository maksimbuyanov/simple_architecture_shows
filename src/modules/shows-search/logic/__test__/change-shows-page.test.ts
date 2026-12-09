import { beforeEach, describe, expect, it, vi } from "vitest";

import { searchStorage } from "~/modules/shows-search/storages/shows";

import { changeGenreFilter } from "../tasks/change-genre-filter";
import { changeSearchQuery } from "../tasks/change-search-query";
import { changeShowsPage } from "../tasks/change-shows-page";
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

describe("changeShowsPage", () => {
	it("передаёт текущий фильтр и обновляет снимок", async () => {
		await changeSearchQuery("dark");
		await changeGenreFilter("Drama", true, true);
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(3)], 2),
		});

		const result = await changeShowsPage(2, true);

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).toHaveBeenCalledWith("dark", ["Drama"], 2);
		expect(searchStorage.result?.page).toBe(2);
		expect(searchStorage.lastSuccessful?.result?.page).toBe(2);
	});

	it("в каталоге не применяет скрытый жанровый фильтр", async () => {
		await changeSearchQuery("dark");
		await changeGenreFilter("Drama", true, true);
		await changeSearchQuery("");
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(4)], 2),
		});

		await changeShowsPage(2, false);

		expect(mockedSearch).toHaveBeenCalledWith("", [], 2);
	});
});
