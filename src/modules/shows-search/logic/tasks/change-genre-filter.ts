import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { applyGenre } from "./apply-genre";
import { clearGenres } from "./clear-genres";
import { rememberSuccessfulSearch } from "./remember-successful-search";
import { searchRequestGuard } from "./request-guard";
import { searchShows } from "./search-shows";
import type { ShowsActionResult } from "./types";

/**
 * Смена жанрового фильтра: отметка одного жанра или сброс «Все».
 * Жанры не перезапрашиваются, меняется только страница выдачи.
 */
export const changeGenreFilter = async (
	genre: string | null,
	checked: boolean,
	hasGenres: boolean,
): Promise<ShowsActionResult> => {
	if (!hasGenres) {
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
		genreStorage.setGenres(previousGenres);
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
