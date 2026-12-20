import { useCallback } from "react";

import { track } from "~/libs/analytics";
import { showError } from "~/libs/notifications";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";

import { changeGenreFilter } from "./tasks/change-genre-filter";

/**
 * Presenter-действия жанрового фильтра: статус загрузки, вызов task и тост.
 * Проверка готовности жанров живёт в самой task.
 */
export const useGenreFilter = () => {
	const runGenreFilter = useCallback(
		async (genre: string | null, checked: boolean) => {
			const hadSelectedGenres = genreStorage.selected.length > 0;
			searchStorage.status = "loading";
			const actionResult = await changeGenreFilter(genre, checked);
			// Устаревший ответ не должен гасить loading более нового запроса
			if (actionResult.ok && actionResult.stale) {
				return;
			}

			searchStorage.status = "success";
			if (!actionResult.ok) {
				showError("Не удалось загрузить фильмы", actionResult.error.message);
				return;
			}

			if (genre === null) {
				if (hadSelectedGenres) {
					track("genresCleared");
				}
			} else {
				track(checked ? "genreApplied" : "genreRemoved", { genre });
			}
		},
		[],
	);

	const onSelect = useCallback(
		(genre: string, checked: boolean) => {
			void runGenreFilter(genre, checked);
		},
		[runGenreFilter],
	);

	const onAll = useCallback(() => {
		void runGenreFilter(null, false);
	}, [runGenreFilter]);

	return { onSelect, onAll };
};
