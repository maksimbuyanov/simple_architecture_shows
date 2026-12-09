// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { Show } from "~/backend/contract/entities";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { usePresenter } from "../usePresenter";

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
	favoriteStorage.ids = new Set();
});

describe("favorites list presenter", () => {
	it("держит снимок списка до его замены", () => {
		favoriteStorage.shows = [makeShow(1), makeShow(2)];
		favoriteStorage.ids = new Set([1, 2]);

		const { result } = renderHook(() => usePresenter());

		expect(result.current.shows).toHaveLength(2);

		act(() => {
			favoriteStorage.ids = new Set([2]);
		});

		expect(result.current.shows).toHaveLength(2);

		act(() => {
			favoriteStorage.shows = [makeShow(2)];
		});

		expect(result.current.shows).toHaveLength(1);
		expect(result.current.shows[0].id).toBe(2);
	});
});
