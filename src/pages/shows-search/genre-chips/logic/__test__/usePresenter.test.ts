// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { showError } from "~/libs/notifications";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";

import { changeGenreFilter } from "../tasks/change-genre-filter";
import { usePresenter } from "../usePresenter";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("../tasks/change-genre-filter", () => ({
	changeGenreFilter: vi.fn(),
}));

const mockedFilter = vi.mocked(changeGenreFilter);

beforeEach(() => {
	vi.clearAllMocks();
	genreStorage.genres = new Map();
	genreStorage.ready = false;
	searchStorage.status = "idle";
});

describe("genre chips presenter", () => {
	it("скрывает чипы, пока жанры не готовы", () => {
		genreStorage.genres = new Map([["Drama", false]]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.isEmpty).toBe(true);
		expect(result.current.chips).toEqual([]);
	});

	it("по клику применяет жанр и проводит статус через loading", async () => {
		genreStorage.genres = new Map([["Drama", false]]);
		genreStorage.ready = true;
		let resolveFilter!: (value: { ok: true }) => void;
		mockedFilter.mockReturnValue(
			new Promise((resolve) => {
				resolveFilter = resolve;
			}),
		);
		const { result } = renderHook(() => usePresenter());

		act(() => {
			result.current.chips[0].onToggle();
		});

		expect(mockedFilter).toHaveBeenCalledWith("Drama", true);
		expect(searchStorage.status).toBe("loading");

		await act(async () => {
			resolveFilter({ ok: true });
		});

		expect(searchStorage.status).toBe("success");
	});

	it("при ошибке показывает тост и оставляет успешную выдачу", async () => {
		genreStorage.genres = new Map([["Drama", false]]);
		genreStorage.ready = true;
		mockedFilter.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());

		await act(async () => {
			result.current.chips[0].onToggle();
		});

		expect(showError).toHaveBeenCalledWith(
			"Не удалось загрузить фильмы",
			"boom",
		);
		expect(searchStorage.status).toBe("success");
	});

	it("устаревший ответ не гасит loading более нового запроса", async () => {
		genreStorage.genres = new Map([["Drama", false]]);
		genreStorage.ready = true;
		mockedFilter.mockResolvedValue({ ok: true, stale: true });
		const { result } = renderHook(() => usePresenter());

		await act(async () => {
			result.current.chips[0].onToggle();
		});

		expect(searchStorage.status).toBe("loading");
	});

	it("«Все» снимает отметки через общий обработчик", async () => {
		genreStorage.genres = new Map([["Drama", true]]);
		genreStorage.ready = true;
		mockedFilter.mockResolvedValue({ ok: true });
		const { result } = renderHook(() => usePresenter());

		await act(async () => {
			result.current.onAll();
		});

		expect(mockedFilter).toHaveBeenCalledWith(null, false);
	});
});
