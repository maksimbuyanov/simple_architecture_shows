// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { changeGenreFilter } from "../tasks/change-genre-filter";
import { changeSearchQuery } from "../tasks/change-search-query";
import { changeShowsPage } from "../tasks/change-shows-page";
import { usePresenter } from "../usePresenter";
import { makePage, makeShow, resetStores } from "./test-fixtures";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("../tasks/change-search-query", () => ({ changeSearchQuery: vi.fn() }));
vi.mock("../tasks/change-shows-page", () => ({ changeShowsPage: vi.fn() }));
vi.mock("../tasks/change-genre-filter", () => ({ changeGenreFilter: vi.fn() }));
vi.mock("../useFavoritesData", () => ({ useFavoritesData: vi.fn() }));
vi.mock("../useUnauthorizedHandler", () => ({
	useUnauthorizedHandler: vi.fn(),
}));

const mockedSearch = vi.mocked(changeSearchQuery);
const mockedPage = vi.mocked(changeShowsPage);
const mockedGenres = vi.mocked(changeGenreFilter);

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
	mockedSearch.mockResolvedValue({ ok: true });
	mockedPage.mockResolvedValue({ ok: true });
	mockedGenres.mockResolvedValue({ ok: true });
});

describe("shows search presenter — статусы", () => {
	it("первичная загрузка каталога проходит через loading и становится success", async () => {
		const { result } = renderHook(() => usePresenter());

		expect(mockedSearch).toHaveBeenCalledWith("", undefined);
		expect(result.current.status).toBe("loading");

		await waitFor(() => expect(result.current.status).toBe("success"));
	});

	it("ошибка пагинации при пустой выдаче переводит статус в error", async () => {
		mockedPage.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(result.current.status).toBe("success"));

		await act(async () => {
			await result.current.onPageChange(2);
		});

		expect(result.current.status).toBe("error");
		expect(mockedPage).toHaveBeenCalledWith(2, false);
	});

	it("ошибка пагинации с уже загруженной выдачей оставляет success", async () => {
		searchStorage.result = makePage([makeShow(1)]);
		mockedPage.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(result.current.status).toBe("success"));

		await act(async () => {
			await result.current.onPageChange(2);
		});

		expect(result.current.status).toBe("success");
	});

	it("ошибка жанрового фильтра не сбрасывает успешную выдачу", async () => {
		mockedGenres.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(result.current.status).toBe("success"));

		await act(async () => {
			result.current.onUpdateGenreMap("Drama", true);
		});

		expect(result.current.status).toBe("success");
		expect(mockedGenres).toHaveBeenCalledWith("Drama", true, false);
	});
});
