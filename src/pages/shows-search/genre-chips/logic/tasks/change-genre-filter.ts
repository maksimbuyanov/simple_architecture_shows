import { normalizeQuery } from "~/pages/shows-search/logic/utils/normalizeQuery";
import { searchRequestGuard } from "~/pages/shows-search/search-request-guard";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/pages/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/pages/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/pages/shows-search/tasks/types";

import { applyGenre } from "./apply-genre";
import { clearGenres } from "./clear-genres";

/**
 * Смена жанрового фильтра: отметка одного жанра или сброс «Все».
 * Жанры не перезапрашиваются, меняется только страница выдачи.
 */
export const changeGenreFilter = async (
	genre: string | null,
	checked: boolean,
): Promise<ShowsActionResult> => {
	if (!genreStorage.ready) {
		return { ok: true };
	}

	const query = searchStorage.query;
	const previousGenres = genreStorage.genres;
	if (genre === null) {
		clearGenres();
	} else {
		applyGenre(genre, checked);
	}

	const requestId = searchRequestGuard.begin();
	const shows = await searchShows(query, genreStorage.selected, 1);
	if (!searchRequestGuard.isCurrent(requestId)) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		genreStorage.genres = previousGenres;
		return { ok: false, stage: "shows", error: shows.error };
	}

	searchStorage.result = shows.data;
	rememberSuccessfulSearch({
		query,
		queryKey: normalizeQuery(query),
		result: shows.data,
	});
	return { ok: true };
};
