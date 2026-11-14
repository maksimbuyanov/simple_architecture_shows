import debounce from "debounce";
import { useEffect, useMemo, useRef, useState } from "react";
import {
	emptyQueryRegistry,
	isEmptyResultError,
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

	const deb = useMemo(() => {
		return debounce(async (value: string) => {
			abortControllerRef.current.abort();
			abortControllerRef.current = new AbortController();

			const registry = emptyQueryRegistry;

			// Скип до loading: запрос заведомо пуст — ни сети, ни мерцания спиннера.
			// Экран при этом уже пуст: скип возможен только в цепочке после пустого ответа.
			if (registry.shouldSkip(value)) {
				setRequestState("success");
				return;
			}

			// Запрос вне пустой ветки — память о ней стирается
			registry.clear();

			setRequestState("loading");
			try {
				await fakeWaiter(query(value, abortControllerRef.current.signal));

				setRequestState("success");
			} catch (err) {
				// Пустая выдача — не ошибка: запоминаем запрос, статус success
				if (isEmptyResultError(err)) {
					registry.registerEmpty(value);
					setRequestState("success");
					return;
				}
				console.error(err);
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
