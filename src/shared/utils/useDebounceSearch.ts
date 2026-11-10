import debounce from "debounce";
import { useEffect, useMemo, useRef, useState } from "react";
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

			setRequestState("loading");
			try {
				await fakeWaiter(query(value, abortControllerRef.current.signal));

				setRequestState("success");
			} catch (err) {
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
