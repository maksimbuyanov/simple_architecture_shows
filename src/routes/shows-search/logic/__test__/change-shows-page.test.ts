import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import {
	makePage,
	makeShow,
	resetStores,
} from "~/routes/shows-search/__test__/test-fixtures";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";

import { changeSearchQuery } from "../tasks/change-search-query";
import { changeShowsPage } from "../tasks/change-shows-page";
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

describe("changeShowsPage", () => {
	it("передаёт текущий фильтр и обновляет снимок", async () => {
		await changeSearchQuery("dark");
		genreStorage.genres = new Map([["Drama", true]]);
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(3)], 2),
		});

		const result = await changeShowsPage(2);

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).toHaveBeenCalledWith("dark", ["Drama"], 2);
		expect(searchStorage.result?.page).toBe(2);
		expect(searchStorage.lastSuccessful?.result?.page).toBe(2);
		expect(track).toHaveBeenCalledWith("pageChanged", {
			from: 1,
			to: 2,
		});
	});

	it("в каталоге не применяет скрытый жанровый фильтр", async () => {
		await changeSearchQuery("dark");
		genreStorage.genres = new Map([["Drama", true]]);
		await changeSearchQuery("");
		mockedSearch.mockClear();
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(4)], 2),
		});

		await changeShowsPage(2);

		expect(mockedSearch).toHaveBeenCalledWith("", [], 2);
	});

	it("новый поиск отменяет незавершённую смену страницы", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockClear();

		let resolvePage!: (value: Awaited<ReturnType<typeof searchShows>>) => void;
		mockedSearch.mockReturnValueOnce(
			new Promise((resolve) => {
				resolvePage = resolve;
			}),
		);
		const pendingPage = changeShowsPage(2);

		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(5)]),
		});
		mockedGenres.mockResolvedValueOnce({ ok: true, data: ["Drama"] });
		await changeSearchQuery("light");

		resolvePage({ ok: true, data: makePage([makeShow(9)], 2) });

		await expect(pendingPage).resolves.toEqual({ ok: true, stale: true });
		expect(searchStorage.result?.items[0].id).toBe(5);
		expect(searchStorage.lastSuccessful?.queryKey).toBe("light");
	});
});
