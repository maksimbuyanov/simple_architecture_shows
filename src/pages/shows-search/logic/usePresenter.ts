import { useCallback, useEffect } from "react";

import { showError } from "~/libs/notifications";

import { searchStorage } from "../storages/shows";
import { EmptyResultError } from "./EmptyQueryRegistry";
import { changeSearchQuery } from "./tasks/change-search-query";
import { changeShowsPage } from "./tasks/change-shows-page";
import { useDebounceSearch } from "./useDebounceSearch";
import { useFavoritesData } from "./useFavoritesData";

const notifySearchError = (title: string, message: string) => {
	showError(title, message);
};

export const usePresenter = () => {
	useFavoritesData();

	const result = searchStorage.useResult();

	const runSearch = useCallback(async (value: string, signal?: AbortSignal) => {
		searchStorage.status = "loading";
		const actionResult = await changeSearchQuery(value, signal);
		if (!actionResult.ok) {
			searchStorage.status =
				actionResult.stage === "genres" ? "success" : "error";
			notifySearchError(
				actionResult.stage === "genres"
					? "Не удалось загрузить жанры"
					: "Не удалось загрузить фильмы",
				actionResult.error.message,
			);
			throw actionResult.error;
		}

		if (actionResult.stale) {
			return;
		}

		searchStorage.status = "success";
		if (actionResult.empty) {
			throw new EmptyResultError();
		}
	}, []);

	useEffect(() => {
		// Первичная загрузка каталога — экранный сценарий, а не глобальный
		void runSearch("").catch(() => undefined);
	}, [runSearch]);

	const { searchInput, onChangeSearchInput } = useDebounceSearch(runSearch);

	const onPageChange = async (page: number) => {
		searchStorage.status = "loading";
		const actionResult = await changeShowsPage(page);
		if (!actionResult.ok) {
			searchStorage.status = searchStorage.result ? "success" : "error";
			notifySearchError(
				"Не удалось загрузить фильмы",
				actionResult.error.message,
			);
			return;
		}
		if (actionResult.stale) {
			return;
		}
		searchStorage.status = "success";
	};

	return {
		searchInput,
		pageResult: result,
		onChangeSearchInput,
		onPageChange,
	};
};
