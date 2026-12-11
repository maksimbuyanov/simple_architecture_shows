// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	makePage,
	makeShow,
} from "~/pages/shows-search/logic/__test__/test-fixtures";
import { searchStorage } from "~/pages/shows-search/storages/shows";

import { usePresenter } from "../usePresenter";

beforeEach(() => {
	searchStorage.status = "idle";
});

describe("shows search result presenter", () => {
	it("читает статус из общего стора", () => {
		searchStorage.status = "error";
		const { result } = renderHook(() =>
			usePresenter({
				pageResult: makePage([makeShow(1)]),
				onPageChange: vi.fn(),
			}),
		);

		expect(result.current.status).toBe("error");
		expect(result.current.list).toHaveLength(1);

		act(() => {
			searchStorage.status = "loading";
		});

		expect(result.current.status).toBe("loading");
	});
});
