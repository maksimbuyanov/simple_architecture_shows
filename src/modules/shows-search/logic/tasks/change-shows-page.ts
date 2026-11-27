import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { rememberSuccessfulSearch } from "./remember-successful-search";
import { searchRequestGuard } from "./request-guard";
import { searchShows } from "./search-shows";
import type { ShowsActionResult } from "./types";

/**
 * Смена страницы выдачи. Жанры не перезапрашиваются;
 * в каталоге фильтр не применяется, даже если он сохранён скрытым.
 */
export const changeShowsPage = async (
	page: number,
	hasGenres: boolean,
): Promise<ShowsActionResult> => {
	const query = searchStorage.query;
	const selected = hasGenres ? genreStorage.selected : [];

	const requestId = searchRequestGuard.begin();
	const shows = await searchShows(query, selected, page);
	if (!searchRequestGuard.isCurrent(requestId)) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		return { ok: false, stage: "shows", error: shows.error };
	}

	searchStorage.result = shows.data;
	if (hasGenres) {
		rememberSuccessfulSearch({
			query,
			queryKey: normalizeQuery(query),
			result: shows.data,
		});
	}
	return { ok: true };
};
