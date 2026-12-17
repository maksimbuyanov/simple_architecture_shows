// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";

import { loadFavoriteIds } from "../load-favorite-ids";

vi.mock("~/libs/backend-client", () => ({
	backendClient: { getFavorites: vi.fn() },
}));

const mockedGetFavorites = vi.mocked(backendClient.getFavorites);

function makeShow(id: number): Show {
	return {
		id,
		name: `Show ${id}`,
		genres: ["Drama"],
		summary: null,
		image: null,
		rating: { average: null },
		premiered: null,
		status: "Running",
	};
}

beforeEach(() => {
	vi.clearAllMocks();
	favoriteStorage.ids = new Set([1, 2]);
	favoriteStorage.shows = [makeShow(1), makeShow(2)];
});

describe("loadFavoriteIds", () => {
	it("сбрасывает снимок избранного до ответа backend", async () => {
		let resolve!: (value: BackendResult<Show[]>) => void;
		mockedGetFavorites.mockReturnValue(
			new Promise<BackendResult<Show[]>>((res) => {
				resolve = res;
			}),
		);

		const pending = loadFavoriteIds();

		expect(favoriteStorage.ids.size).toBe(0);
		expect(favoriteStorage.shows).toHaveLength(0);

		resolve({ ok: true, data: [makeShow(3)] });
		await pending;

		expect(favoriteStorage.ids).toEqual(new Set([3]));
	});
});
