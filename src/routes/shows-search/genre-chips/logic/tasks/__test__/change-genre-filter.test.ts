import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import {
	makePage,
	makeShow,
	resetStores,
} from "~/routes/shows-search/__test__/test-fixtures";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";

import { changeGenreFilter } from "../change-genre-filter";

vi.mock("~/routes/shows-search/tasks/search-shows", () => ({
	searchShows: vi.fn(),
}));

const mockedSearch = vi.mocked(searchShows);

const setSearchContext = () => {
	const firstPage = makePage([makeShow(1)]);
	searchStorage.query = "dark";
	searchStorage.result = firstPage;
	searchStorage.lastSuccessful = {
		query: "dark",
		queryKey: "dark",
		result: firstPage,
	};
	genreStorage.genres = new Map([
		["Drama", false],
		["Comedy", false],
	]);
	genreStorage.ready = true;
};

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
	mockedSearch.mockResolvedValue({ ok: true, data: makePage([makeShow(1)]) });
});

describe("changeGenreFilter", () => {
	it("применяет жанр, грузит первую страницу и обновляет снимок", async () => {
		setSearchContext();
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(2)]),
		});

		const result = await changeGenreFilter("Drama", true);

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).toHaveBeenCalledWith("dark", ["Drama"], 1);
		expect(genreStorage.selected).toEqual(["Drama"]);
		expect(searchStorage.result?.items[0].id).toBe(2);
		expect(searchStorage.lastSuccessful?.result?.items[0].id).toBe(2);
	});

	it("при ошибке откатывает выбор и оставляет прежнюю выдачу", async () => {
		setSearchContext();
		mockedSearch.mockResolvedValueOnce({
			ok: false,
			error: new ApiError("boom"),
		});

		const result = await changeGenreFilter("Drama", true);

		expect(result).toEqual({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		expect(genreStorage.genres.get("Drama")).toBe(false);
		expect(searchStorage.result?.items[0].id).toBe(1);
	});

	it("сброс «Все» снимает отметки", async () => {
		setSearchContext();
		genreStorage.genres = new Map([["Drama", true]]);

		const result = await changeGenreFilter(null, false);

		expect(result).toEqual({ ok: true });
		expect(genreStorage.selected).toEqual([]);
	});

	it("не трогает выдачу, пока жанры не готовы", async () => {
		const result = await changeGenreFilter("Drama", true);

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).not.toHaveBeenCalled();
		expect(searchStorage.result).toBeNull();
	});

	it("новый запрос отменяет незавершённую смену жанра", async () => {
		setSearchContext();
		mockedSearch.mockClear();

		let resolveGenre!: (value: Awaited<ReturnType<typeof searchShows>>) => void;
		mockedSearch.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveGenre = resolve;
			}),
		);
		const pendingGenre = changeGenreFilter("Drama", true);

		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(5)]),
		});
		await changeGenreFilter("Comedy", true);

		resolveGenre({ ok: true, data: makePage([makeShow(9)]) });

		await expect(pendingGenre).resolves.toEqual({ ok: true, stale: true });
		expect(searchStorage.result?.items[0].id).toBe(5);
	});
});
