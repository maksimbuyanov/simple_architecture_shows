import { notifications } from "@mantine/notifications";
import { useCallback, useEffect, useState } from "react";

import { EmptyResultError } from "~/core/EmptyQueryRegistry";
import { useDebounceSearch } from "~/shared/utils/useDebounceSearch";

import { genreStorage } from "../storages/genres";
import { searchStorage } from "../storages/shows";
import { changeGenreFilter } from "./tasks/change-genre-filter";
import { changeSearchQuery } from "./tasks/change-search-query";
import { changeShowsPage } from "./tasks/change-shows-page";
import { useFavoritesData } from "./useFavoritesData";

export type SearchStatus = "idle" | "loading" | "success" | "error";

const notifySearchError = (title: string, message: string) => {
	notifications.show({ color: "red", title, message });
};

export const usePresenter = () => {
	useFavoritesData();

	const result = searchStorage.useResult();
	const genres = genreStorage.useGenres();
	const [status, setStatus] = useState<SearchStatus>("idle");
	const [genresReady, setGenresReady] = useState(false);

	const runSearch = useCallback(async (value: string, signal?: AbortSignal) => {
		setStatus("loading");
		const actionResult = await changeSearchQuery(value, signal);
		if (!actionResult.ok) {
			setGenresReady(false);
			setStatus(actionResult.stage === "genres" ? "success" : "error");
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

		setStatus("success");
		setGenresReady(value.trim().length > 0 && genreStorage.genres.size > 0);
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
		setStatus("loading");
		const actionResult = await changeShowsPage(page, genresReady);
		if (!actionResult.ok) {
			setStatus(result ? "success" : "error");
			notifySearchError(
				"Не удалось загрузить фильмы",
				actionResult.error.message,
			);
			return;
		}
		if (actionResult.stale) {
			return;
		}
		setStatus("success");
	};

	const runGenreFilter = async (genre: string | null, checked: boolean) => {
		setStatus("loading");
		const actionResult = await changeGenreFilter(genre, checked, genresReady);
		if (!actionResult.ok) {
			setStatus("success");
			notifySearchError(
				"Не удалось загрузить фильмы",
				actionResult.error.message,
			);
			return;
		}
		if (actionResult.stale) {
			return;
		}
		setStatus("success");
	};

	const onUpdateGenreMap = (genre: string, state: boolean) => {
		void runGenreFilter(genre, state);
	};

	const onResetGenreFilter = () => {
		void runGenreFilter(null, false);
	};

	return {
		searchInput,
		status,
		pageResult: result,
		genreMap: genresReady ? genres : new Map<string, boolean>(),
		onChangeSearchInput,
		onUpdateGenreMap,
		onResetGenreFilter,
		onPageChange,
	};
};
