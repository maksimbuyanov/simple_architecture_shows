import { notifications } from "@mantine/notifications";
import { useCallback } from "react";

import { EmptyResultError } from "~/core/EmptyQueryRegistry";
import { useDebounceSearch } from "~/shared/utils/useDebounceSearch";

import { genreStorage } from "../storages/genres";
import { searchStorage } from "../storages/shows";
import { changeGenreFilter } from "./tasks/change-genre-filter";
import { changeSearchQuery } from "./tasks/change-search-query";
import { changeShowsPage } from "./tasks/change-shows-page";

export const usePresenter = () => {
	const result = searchStorage.useResult();
	const status = searchStorage.useStatus();
	const genresStatus = searchStorage.useGenresStatus();
	const genres = genreStorage.useGenres();

	const runSearch = useCallback(async (query: string, signal?: AbortSignal) => {
		const actionResult = await changeSearchQuery(query, signal);
		if (!actionResult.ok) {
			notifications.show({
				color: "red",
				title:
					actionResult.stage === "genres"
						? "Не удалось загрузить жанры"
						: "Не удалось загрузить фильмы",
				message: actionResult.error,
			});
			throw new Error(actionResult.error);
		}
		if (actionResult.empty) {
			throw new EmptyResultError();
		}
	}, []);

	const { searchInput, onChangeSearchInput } = useDebounceSearch(runSearch);

	const onUpdateGenreMap = async (genre: string, state: boolean) => {
		const actionResult = await changeGenreFilter(genre, state);
		if (!actionResult.ok) {
			notifications.show({
				color: "red",
				title: "Не удалось загрузить фильмы",
				message: actionResult.error,
			});
		}
	};

	const onResetGenreFilter = async () => {
		const actionResult = await changeGenreFilter(null, false);
		if (!actionResult.ok) {
			notifications.show({
				color: "red",
				title: "Не удалось загрузить фильмы",
				message: actionResult.error,
			});
		}
	};

	const onPageChange = async (page: number) => {
		const actionResult = await changeShowsPage(page);
		if (!actionResult.ok) {
			notifications.show({
				color: "red",
				title: "Не удалось загрузить фильмы",
				message: actionResult.error,
			});
		}
	};

	return {
		searchInput,
		status,
		pageResult: result,
		genreMap: genresStatus === "ready" ? genres : new Map<string, boolean>(),
		onChangeSearchInput,
		onUpdateGenreMap,
		onResetGenreFilter,
		onPageChange,
	};
};
