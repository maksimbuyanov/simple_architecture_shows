import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/routes/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/routes/shows-search/tasks/types";
import { normalizeQuery } from "~/routes/shows-search/utils/normalizeQuery";
import { beginSearchRequest } from "~/routes/shows-search/utils/search-request";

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

	const requestSignal = beginSearchRequest();
	const shows = await searchShows(query, genreStorage.selected, 1);
	if (requestSignal.aborted) {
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
