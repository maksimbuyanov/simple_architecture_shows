// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { Show } from "~/backend/contract/entities";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { usePresenter } from "./usePresenter";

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
	favoriteStorage.shows = [];
	favoriteStorage.ids = new Set([]);
});

describe("favorites list presenter", () => {
	it("оставляет карточку после удаления и снимает заливку звезды", () => {
		favoriteStorage.shows = [makeShow(1), makeShow(2)];
		favoriteStorage.ids = new Set([1, 2]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.items).toHaveLength(2);
		expect(result.current.items.every((item) => item.isFavorite)).toBe(true);

		act(() => {
			favoriteStorage.ids = new Set(
				[...favoriteStorage.ids].filter((id) => id !== 1),
			);
		});

		expect(result.current.items).toHaveLength(2);
		expect(result.current.items[0].isFavorite).toBe(false);
		expect(result.current.items[1].isFavorite).toBe(true);

		act(() => {
			favoriteStorage.ids = new Set([...favoriteStorage.ids, 1]);
		});

		expect(result.current.items[0].isFavorite).toBe(true);
	});

	it("убирает карточку только после замены снимка списка", () => {
		favoriteStorage.shows = [makeShow(1), makeShow(2)];
		favoriteStorage.ids = new Set([2]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.items).toHaveLength(2);

		act(() => {
			favoriteStorage.shows = [makeShow(2)];
		});

		expect(result.current.items).toHaveLength(1);
		expect(result.current.items[0].id).toBe(2);
	});
});
