import { beforeEach, describe, expect, it, vi } from "vitest";

import { genreStorage } from "../storages/genres";
import { searchStorage } from "../storages/shows";
import { changeSearchQuery } from "./tasks/change-search-query";
import { fetchGenres } from "./tasks/fetch-genres";
import { searchShows } from "./tasks/search-shows";
import { makePage, makeShow, resetStores } from "./test-fixtures";

vi.mock("./tasks/search-shows", () => ({ searchShows: vi.fn() }));
vi.mock("./tasks/fetch-genres", () => ({ fetchGenres: vi.fn() }));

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
		expect(searchStorage.status).toBe("success");
		expect(searchStorage.genresStatus).toBe("ready");
		expect(searchStorage.lastSuccessful?.queryKey).toBe("dark");
	});

	it("пустая выдача не сбрасывает жанры и не обновляет успешный поиск", async () => {
		genreStorage.setGenres(new Map([["Drama", true]]));
		mockedSearch.mockResolvedValue({ ok: true, data: makePage([]) });

		const result = await changeSearchQuery("qqqq");

		expect(result).toEqual({ ok: true, empty: true });
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(genreStorage.genres.get("Drama")).toBe(true);
		expect(searchStorage.genresStatus).toBe("idle");
		expect(searchStorage.lastSuccessful).toBeNull();
	});

	it("возврат к успешному поиску не идёт в бекенд и сохраняет фильтр", async () => {
		await changeSearchQuery("dark");
		genreStorage.setGenres(new Map([["Drama", true]]));
		mockedSearch.mockResolvedValueOnce({ ok: true, data: makePage([]) });
		await changeSearchQuery("qqqq");

		mockedSearch.mockClear();
		mockedGenres.mockClear();

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.status).toBe("success");
		expect(searchStorage.genresStatus).toBe("ready");
		expect(genreStorage.selected).toEqual(["Drama"]);
		expect(searchStorage.result?.items.map((show) => show.id)).toEqual([1]);
	});

	it("ошибка жанров скрывает строку и не обновляет успешный поиск", async () => {
		mockedGenres.mockResolvedValue({ ok: false, error: "boom" });

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: false, stage: "genres", error: "boom" });
		expect(searchStorage.status).toBe("success");
		expect(searchStorage.genresStatus).toBe("error");
		expect(searchStorage.lastSuccessful).toBeNull();
	});

	it("ошибка другого запроса не мешает вернуться к успешному поиску", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockResolvedValueOnce({ ok: false, error: "boom" });
		await changeSearchQuery("bad");
		mockedSearch.mockClear();
		mockedGenres.mockClear();

		const result = await changeSearchQuery("dark");

		expect(result).toEqual({ ok: true });
		expect(mockedSearch).not.toHaveBeenCalled();
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.status).toBe("success");
		expect(searchStorage.genresStatus).toBe("ready");
	});

	it("пустая строка загружает каталог без жанров", async () => {
		await changeSearchQuery("dark");
		mockedSearch.mockClear();
		mockedGenres.mockClear();

		await changeSearchQuery("   ");

		expect(mockedSearch).toHaveBeenCalledWith("", [], 1);
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.query).toBe("");
		expect(searchStorage.genresStatus).toBe("idle");
		expect(searchStorage.lastSuccessful?.queryKey).toBe("dark");
	});
});
