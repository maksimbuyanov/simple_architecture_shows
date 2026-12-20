import { useCallback } from "react";

import { track } from "~/libs/analytics";
import { useInputDebounce } from "~/libs/input-debounce";
import { fakeWaiter } from "~/utils/fakeWaiter";

import { normalizeQuery } from "../utils/normalizeQuery";
import { emptyQueryRegistry, isEmptyResultError } from "./EmptyQueryRegistry";
import { shouldSkipRequest } from "./utils/shouldSkipRequest";

/**
 * Поиск с дебаунсом: пустые ветки не ходят в сеть повторно,
 * а общая обвязка живёт в libs/input-debounce.
 */
export const useDebounceSearch = <T>(
	query: (query: string, signal?: AbortSignal) => Promise<T>,
) => {
	const run = useCallback(
		async (value: string, signal: AbortSignal) => {
			emptyQueryRegistry.clear();
			const waiter = fakeWaiter(Promise.resolve());

			try {
				await query(value, signal);
				await waiter;
			} catch (error) {
				if (isEmptyResultError(error)) {
					emptyQueryRegistry.registerEmpty(value);
					return;
				}
				throw error;
			}
		},
		[query],
	);

	const shouldSkip = useCallback((value: string) => {
		const skip = shouldSkipRequest(value, emptyQueryRegistry);
		if (skip) {
			// пользователь продолжил вводить после пустой выдачи:
			// сеть не трогаем, но попытку поиска фиксируем
			track("searchSkipped", { query: value.trim() });
		}
		return skip;
	}, []);

	const { input, state, onChange } = useInputDebounce({
		run,
		initialValue: "",
		shouldSkip,
		normalize: normalizeQuery,
	});

	return {
		searchInput: input,
		requestState: state,
		onChangeSearchInput: onChange,
	};
};
