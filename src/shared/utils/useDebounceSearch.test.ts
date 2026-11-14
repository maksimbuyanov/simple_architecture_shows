// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	EmptyResultError,
	emptyQueryRegistry,
} from "~/core/EmptyQueryRegistry";
import { useDebounceSearch } from "./useDebounceSearch";

// debounce(300) + fakeWaiter(500)
const DEBOUNCE_MS = 300;
const WAITER_MS = 500;

describe("useDebounceSearch — работа с пустыми запросами", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		// хук работает с общим синглтоном — чистим между тестами
		emptyQueryRegistry.clear();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	const type = (
		result: { current: ReturnType<typeof useDebounceSearch> },
		value: string,
	) => {
		act(() => result.current.onChangeSearchInput(value));
	};

	const flush = async () => {
		await act(async () => {
			await vi.advanceTimersByTimeAsync(DEBOUNCE_MS + WAITER_MS);
		});
	};

	it("EmptyResultError регистрирует запрос как пустой, статус — success", async () => {
		const query = vi.fn(async () => {
			throw new EmptyResultError();
		});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "4к");
		await flush();

		expect(query).toHaveBeenCalledTimes(1);
		expect(emptyQueryRegistry.shouldSkip("4к")).toBe(true);
		expect(result.current.requestState).toBe("success");
	});

	it("уточнение пустого запроса не уходит в сеть (доп 3)", async () => {
		const query = vi.fn(async (value: string) => {
			if (value === "4к") {
				throw new EmptyResultError();
			}
			return [];
		});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "4к");
		await flush();
		expect(query).toHaveBeenCalledTimes(1);

		type(result, "4кк");
		await flush();

		expect(query).toHaveBeenCalledTimes(1);
		expect(result.current.requestState).toBe("success");
	});

	it("возврат удалением к пустому запросу не уходит в сеть (доп 4)", async () => {
		const query = vi.fn(async (value: string) => {
			if (value === "4к") {
				throw new EmptyResultError();
			}
			return [];
		});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "4к");
		await flush();
		expect(query).toHaveBeenCalledTimes(1);

		// печатаем глубже — скипы, запросов нет
		type(result, "4кк");
		await flush();
		type(result, "4ккк");
		await flush();
		// удаляем обратно — тоже скипы
		type(result, "4кк");
		await flush();
		type(result, "4к");
		await flush();

		expect(query).toHaveBeenCalledTimes(1);
	});

	it("запрос из другой ветки уходит в сеть и стирает память о пустой", async () => {
		const query = vi.fn(async (value: string) => {
			if (value === "4к") {
				throw new EmptyResultError();
			}
			return ["show"];
		});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "4к");
		await flush();
		type(result, "бере");
		await flush();

		expect(query).toHaveBeenCalledTimes(2);
		expect(result.current.requestState).toBe("success");
		// вышли из пустой ветки — она забыта
		expect(emptyQueryRegistry.shouldSkip("4кк")).toBe(false);
	});

	it("после выхода из ветки возврат к пустому запросу идёт в сеть", async () => {
		const query = vi.fn(async (value: string) => {
			if (value === "4к") {
				throw new EmptyResultError();
			}
			return ["show"];
		});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "4к");
		await flush();
		// стёр символ — вышли из ветки, память стёрта
		type(result, "4");
		await flush();
		// вернулись — памяти нет, честный запрос
		type(result, "4к");
		await flush();

		expect(query).toHaveBeenCalledTimes(3);
		// повторный пустой ответ снова зарегистрировал запрос
		expect(emptyQueryRegistry.shouldSkip("4кк")).toBe(true);
	});

	it("непустая выдача не регистрируется как пустая", async () => {
		const query = vi.fn(async () => ["show"]);
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "murder");
		await flush();

		expect(emptyQueryRegistry.shouldSkip("murders")).toBe(false);
		expect(result.current.requestState).toBe("success");
	});

	it("обычная ошибка переводит статус в error и не регистрируется", async () => {
		const query = vi.fn(async () => {
			throw new Error("network");
		});
		const consoleError = vi
			.spyOn(console, "error")
			.mockImplementation(() => {});
		const { result } = renderHook(() => useDebounceSearch(query));

		type(result, "murder");
		await flush();

		expect(result.current.requestState).toBe("error");
		expect(emptyQueryRegistry.shouldSkip("murders")).toBe(false);
		consoleError.mockRestore();
	});
});
