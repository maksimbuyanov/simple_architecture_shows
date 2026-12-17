import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PaginatedResult, Show } from "~/backend/contract/entities";
import type { BackendResult } from "~/libs/backend-client";
import {
	makePage,
	makeShow,
	resetStores,
} from "~/pages/shows-search/__test__/test-fixtures";
import { searchStorage } from "~/pages/shows-search/storages/shows";
import { searchShows } from "~/pages/shows-search/tasks/search-shows";

import { changeSearchQuery } from "../tasks/change-search-query";
import { fetchGenres } from "../tasks/fetch-genres";

vi.mock("~/pages/shows-search/tasks/search-shows", () => ({
	searchShows: vi.fn(),
}));
vi.mock("../tasks/fetch-genres", () => ({ fetchGenres: vi.fn() }));

const mockedSearch = vi.mocked(searchShows);
const mockedGenres = vi.mocked(fetchGenres);

beforeEach(() => {
	vi.clearAllMocks();
	resetStores();
});

describe("changeSearchQuery — отмена", () => {
	it("устаревший ответ не перетирает текущее состояние", async () => {
		let resolveSearch!: (value: BackendResult<PaginatedResult<Show>>) => void;
		mockedSearch.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveSearch = resolve;
			}),
		);

		const controller = new AbortController();
		const pending = changeSearchQuery("dark", controller.signal);
		controller.abort();
		resolveSearch({ ok: true, data: makePage([makeShow(9)]) });

		await expect(pending).resolves.toEqual({ ok: true, stale: true });
		expect(mockedGenres).not.toHaveBeenCalled();
		expect(searchStorage.query).toBe("");
		expect(searchStorage.result).toBeNull();
	});

	it("новый поисковый запрос отменяет предыдущий", async () => {
		let resolveFirst!: (value: BackendResult<PaginatedResult<Show>>) => void;
		mockedSearch.mockReturnValueOnce(
			new Promise((resolve) => {
				resolveFirst = resolve;
			}),
		);

		const first = changeSearchQuery("dark");
		mockedSearch.mockResolvedValueOnce({
			ok: true,
			data: makePage([makeShow(2)]),
		});
		mockedGenres.mockResolvedValueOnce({ ok: true, data: ["Drama"] });
		const second = changeSearchQuery("light");

		resolveFirst({ ok: true, data: makePage([makeShow(1)]) });

		await expect(first).resolves.toEqual({ ok: true, stale: true });
		await expect(second).resolves.toEqual({ ok: true });
		expect(searchStorage.query).toBe("light");
		expect(searchStorage.result?.items[0].id).toBe(2);
	});
});
