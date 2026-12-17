import { useCallback } from "react";

import { showError } from "~/libs/notifications";

import { searchStorage } from "../storages/shows";
import { EmptyResultError } from "./EmptyQueryRegistry";
import { changeSearchQuery } from "./tasks/change-search-query";
import { changeShowsPage } from "./tasks/change-shows-page";

const notifySearchError = (title: string, message: string) => {
	showError(title, message);
};

/** Presenter-действия поиска: статус, ошибки и вызовы tasks */
export const useSearchActions = () => {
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

	return { runSearch, onPageChange };
};
