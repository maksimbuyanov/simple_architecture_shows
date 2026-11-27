import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { applyGenre } from "./apply-genre";
import { clearGenres } from "./clear-genres";
import { rememberSuccessfulSearch } from "./remember-successful-search";
import { searchShows } from "./search-shows";
import type { ShowsActionResult } from "./types";

/**
 * Смена жанрового фильтра: отметка одного жанра или сброс «Все».
 * Жанры не перезапрашиваются, меняется только страница выдачи.
 */
export const changeGenreFilter = async (
	genre: string | null,
	checked: boolean,
): Promise<ShowsActionResult> => {
	const query = searchStorage.query;
	if (query.trim().length === 0 || searchStorage.genresStatus !== "ready") {
		return { ok: true };
	}

	const previousGenres = genreStorage.genres;
	if (genre === null) {
		clearGenres();
	} else {
		applyGenre(genre, checked);
	}

	const requestId = searchStorage.beginRequest();
	searchStorage.status = "loading";

	const shows = await searchShows(query, genreStorage.selected, 1);
	if (!searchStorage.isCurrentRequest(requestId)) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		genreStorage.setGenres(previousGenres);
		searchStorage.status = "success";
		return { ok: false, stage: "shows", error: shows.error };
	}

	searchStorage.result = shows.data;
	searchStorage.page = shows.data.page;
	searchStorage.status = "success";
	rememberSuccessfulSearch({
		query,
		queryKey: normalizeQuery(query),
		page: shows.data.page,
		result: shows.data,
	});
	return { ok: true };
};
