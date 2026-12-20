import { useEffect } from "react";

import { usePageView } from "~/logic/usePageView";

import { searchStorage } from "../storages/shows";
import { useDebounceSearch } from "./useDebounceSearch";
import { useSearchActions } from "./useSearchActions";

export const usePresenter = () => {
	usePageView("/", "Каталог");
	const result = searchStorage.useResult();
	const { runSearch, onPageChange } = useSearchActions();

	useEffect(() => {
		// Первичная загрузка каталога — экранный сценарий, а не глобальный
		void runSearch("").catch(() => undefined);
	}, [runSearch]);

	const { searchInput, onChangeSearchInput } = useDebounceSearch(runSearch);

	return {
		searchInput,
		pageResult: result,
		onChangeSearchInput,
		onPageChange,
	};
};
