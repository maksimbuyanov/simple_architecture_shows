// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import type { ChangeEvent } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { track } from "~/libs/analytics";
import { searchStorage } from "~/routes/shows-search/storages/shows";

import { usePresenter } from "../usePresenter";

vi.mock("~/libs/analytics", () => ({ track: vi.fn() }));

beforeEach(() => {
	vi.clearAllMocks();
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

	it("фиксирует очистку строки ввода, но не обычный ввод", () => {
		const onChange = vi.fn();
		const { result } = renderHook(() =>
			usePresenter({ value: "dark", onChange }),
		);
		const event = {
			currentTarget: { value: "" },
		} as ChangeEvent<HTMLInputElement>;

		result.current.onChange(event);
		result.current.onReset();

		expect(track).toHaveBeenCalledTimes(2);
		expect(track).toHaveBeenCalledWith("searchCleared");
	});

	it("не трекает обычный ввод и незаполненный сброс", () => {
		const onChange = vi.fn();
		const { result } = renderHook(() =>
			usePresenter({ value: "dar", onChange }),
		);
		const event = {
			currentTarget: { value: "dark" },
		} as ChangeEvent<HTMLInputElement>;

		result.current.onChange(event);
		expect(track).not.toHaveBeenCalled();
	});
});
