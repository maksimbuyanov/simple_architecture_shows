// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "~/libs/backend-client";
import {
	makePage,
	makeShow,
	resetStores,
} from "~/pages/shows-search/__test__/test-fixtures";
import { searchStorage } from "~/pages/shows-search/storages/shows";

import { changeSearchQuery } from "../tasks/change-search-query";
import { changeShowsPage } from "../tasks/change-shows-page";
import { usePresenter } from "../usePresenter";

vi.mock("~/libs/notifications", () => ({
	showError: vi.fn(),
}));
vi.mock("../tasks/change-search-query", () => ({ changeSearchQuery: vi.fn() }));
vi.mock("../tasks/change-shows-page", () => ({ changeShowsPage: vi.fn() }));
vi.mock("../useFavoritesData", () => ({ useFavoritesData: vi.fn() }));

const mockedSearch = vi.mocked(changeSearchQuery);
const mockedPage = vi.mocked(changeShowsPage);

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
	mockedSearch.mockResolvedValue({ ok: true });
	mockedPage.mockResolvedValue({ ok: true });
});

describe("shows search presenter — статусы", () => {
	it("первичная загрузка каталога проходит через loading и становится success", async () => {
		renderHook(() => usePresenter());

		expect(mockedSearch).toHaveBeenCalledWith("", undefined);
		expect(searchStorage.status).toBe("loading");

		await waitFor(() => expect(searchStorage.status).toBe("success"));
	});

	it("ошибка пагинации при пустой выдаче переводит статус в error", async () => {
		mockedPage.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(searchStorage.status).toBe("success"));

		await act(async () => {
			await result.current.onPageChange(2);
		});

		expect(searchStorage.status).toBe("error");
		expect(mockedPage).toHaveBeenCalledWith(2);
	});

	it("ошибка пагинации с уже загруженной выдачей оставляет success", async () => {
		searchStorage.result = makePage([makeShow(1)]);
		mockedPage.mockResolvedValue({
			ok: false,
			stage: "shows",
			error: new ApiError("boom"),
		});
		const { result } = renderHook(() => usePresenter());
		await waitFor(() => expect(searchStorage.status).toBe("success"));

		await act(async () => {
			await result.current.onPageChange(2);
		});

		expect(searchStorage.status).toBe("success");
	});
});
