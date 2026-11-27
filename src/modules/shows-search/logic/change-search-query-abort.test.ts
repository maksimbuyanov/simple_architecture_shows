import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PaginatedResult, Show } from "~/backend/contract/entities";
import type { BackendResult } from "~/shared/api/backend-client";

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
		expect(searchStorage.status).toBe("idle");
		expect(searchStorage.genresStatus).toBe("idle");
	});
});
