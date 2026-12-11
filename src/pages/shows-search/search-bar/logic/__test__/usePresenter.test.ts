// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { ChangeEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { searchStorage } from "~/pages/shows-search/storages/shows";

import { usePresenter } from "../usePresenter";

beforeEach(() => {
	searchStorage.status = "idle";
});

describe("search bar presenter", () => {
	it("показывает loading из общего статуса поиска", () => {
		const { result } = renderHook(() =>
			usePresenter({ value: "", onChange: vi.fn() }),
		);

		expect(result.current.loading).toBe(false);

		act(() => {
			searchStorage.status = "loading";
		});

		expect(result.current.loading).toBe(true);
	});

	it("прокидывает ввод и сброс строки", () => {
		const onChange = vi.fn();
		const { result } = renderHook(() =>
			usePresenter({ value: "dark", onChange }),
		);
		const event = {
			currentTarget: { value: "comedy" },
		} as ChangeEvent<HTMLInputElement>;

		result.current.onChange(event);
		result.current.onReset();

		expect(onChange).toHaveBeenNthCalledWith(1, "comedy");
		expect(onChange).toHaveBeenNthCalledWith(2, "");
	});
});
