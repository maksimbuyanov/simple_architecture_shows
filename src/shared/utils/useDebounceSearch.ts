import debounce from "debounce";
import { useEffect, useMemo, useRef, useState } from "react";

import {
	emptyQueryRegistry,
	isEmptyResultError,
	normalizeQuery,
} from "~/core/EmptyQueryRegistry";

import { fakeWaiter } from "./api";

export const useDebounceSearch = <T>(
	query: (query: string, signal?: AbortSignal) => Promise<T>,
) => {
	/*
	 * *сохранение предыдущего результата и если после дебаунса он не изменился, то отменять дебаунс и запрос
	 * */
	const [searchInput, setSearchInput] = useState<string>("");
	const [requestState, setRequestState] = useState<
		"idle" | "loading" | "error" | "success"
	>("idle");
	const onChangeSearchInput = (value: string) => {
		setSearchInput(value);
		deb(value);
	};

	const abortControllerRef = useRef<AbortController>(new AbortController());

	// Последний реально выполненный запрос: повтор с тем же текстом — без сети
	const lastExecutedQueryRef = useRef<string | null>(null);

	const deb = useMemo(() => {
		return debounce(async (value: string) => {
			abortControllerRef.current.abort();
			abortControllerRef.current = new AbortController();
			const controller = abortControllerRef.current;

			const key = normalizeQuery(value);

			// Запрос идентичен последнему выполненному: ни сети, ни сброса UI
			if (lastExecutedQueryRef.current === key) {
				setRequestState("success");
				return;
			}

			// Скип до loading: запрос заведомо пуст — ни сети, ни мерцания спиннера.
			// Экран при этом уже пуст: скип возможен только в цепочке после пустого ответа.
			if (emptyQueryRegistry.shouldSkip(value)) {
				setRequestState("success");
				return;
			} else {
				// Запрос вне пустой ветки — память о ней стирается
				emptyQueryRegistry.clear();
			}

			setRequestState("loading");
			try {
				// Искусственная задержка идёт параллельно запросу, итоговое время — max из двух
				const waiter = fakeWaiter(Promise.resolve());
				await query(value, controller.signal);

				// Пока запрос летел, дебаунс успел запустить следующий — этот ответ устарел
				if (controller.signal.aborted) {
					return;
				}

				// Запрос уже применил состояние: повтор этого текста можно скипать
				lastExecutedQueryRef.current = key;
				await waiter;

				if (controller.signal.aborted) {
					return;
				}

				setRequestState("success");
			} catch (err) {
				if (controller.signal.aborted) {
					return;
				}

				// Пустая выдача — не ошибка: запоминаем запрос, статус success
				if (isEmptyResultError(err)) {
					emptyQueryRegistry.registerEmpty(value);
					lastExecutedQueryRef.current = key;
					setRequestState("success");
					return;
				}
				console.error(err);
				// Ошибка не запоминается: следующая попытка должна честно повторить запрос
				lastExecutedQueryRef.current = null;
				setRequestState("error");
			}
		}, 300);
	}, [query]);

	useEffect(() => {
		return () => deb.clear();
	}, [deb]);

	return {
		searchInput,
		requestState,
		onChangeSearchInput,
	};
};
