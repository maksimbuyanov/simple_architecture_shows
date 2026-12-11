import { showError } from "~/libs/notifications";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";

import { changeGenreFilter } from "./tasks/change-genre-filter";

const EMPTY_GENRES = new Map<string, boolean>();

export const usePresenter = () => {
	const genres = genreStorage.useGenres();
	const ready = genreStorage.useReady();

	const runGenreFilter = async (genre: string | null, checked: boolean) => {
		if (!ready) {
			return;
		}

		searchStorage.status = "loading";
		const actionResult = await changeGenreFilter(genre, checked);
		// Устаревший ответ не должен гасить loading более нового запроса
		if (actionResult.ok && actionResult.stale) {
			return;
		}

		searchStorage.status = "success";
		if (!actionResult.ok) {
			showError("Не удалось загрузить фильмы", actionResult.error.message);
		}
	};

	const onSelect = (genre: string, checked: boolean) => {
		void runGenreFilter(genre, checked);
	};

	const onAll = () => {
		void runGenreFilter(null, false);
	};

	const visibleGenres = ready ? genres : EMPTY_GENRES;
	const chips = [...visibleGenres.entries()].map(([genre, state]) => ({
		genre,
		state,
		onToggle: () => onSelect(genre, !state),
	}));

	return {
		isEmpty: visibleGenres.size === 0,
		isSelectedAll: [...visibleGenres.values()].every((state) => !state),
		chips,
		onAll,
	};
};
