import { useCallback } from "react";

import { fakeWaiter } from "~/libs/fake-waiter";
import { useInputDebounce } from "~/libs/input-debounce";

import { emptyQueryRegistry, isEmptyResultError } from "./EmptyQueryRegistry";
import { normalizeQuery } from "./utils/normalizeQuery";

const shouldSkipRequest = (value: string) =>
	emptyQueryRegistry.shouldSkip(value);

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

	const { input, state, onChange } = useInputDebounce({
		run,
		initialValue: "",
		shouldSkip: shouldSkipRequest,
		normalize: normalizeQuery,
	});

	return {
		searchInput: input,
		requestState: state,
		onChangeSearchInput: onChange,
	};
};
