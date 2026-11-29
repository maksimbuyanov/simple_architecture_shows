// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import type { Show } from "~/backend/contract/entities";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { userStorage } from "~/storages/user";

import { usePresenter } from "./usePresenter";

const show: Show = {
	id: 1,
	name: "Show 1",
	genres: ["Drama"],
	summary: null,
	image: null,
	rating: { average: null },
	premiered: null,
	status: "Running",
};

beforeEach(() => {
	userStorage.user = { email: "user@example.com" };
	favoriteStorage.ids = new Set([1]);
});

describe("favorite card presenter", () => {
	it("берёт заливку звезды из общего стора", () => {
		const { result } = renderHook(() => usePresenter({ show }));

		expect(result.current.isFavorite).toBe(true);

		act(() => {
			favoriteStorage.ids = new Set();
		});

		expect(result.current.isFavorite).toBe(false);
	});
});
