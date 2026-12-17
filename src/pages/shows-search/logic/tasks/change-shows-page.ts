import { searchRequestGuard } from "~/pages/shows-search/search-request-guard";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/pages/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/pages/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/pages/shows-search/tasks/types";

import { normalizeQuery } from "../utils/normalizeQuery";

/**
 * Смена страницы выдачи. Жанры не перезапрашиваются;
 * в каталоге фильтр не применяется, даже если он сохранён скрытым.
 */
export const changeShowsPage = async (
	page: number,
): Promise<ShowsActionResult> => {
	const query = searchStorage.query;
	const selected = genreStorage.ready ? genreStorage.selected : [];

	const requestId = searchRequestGuard.begin();
	const shows = await searchShows(query, selected, page);
	if (!searchRequestGuard.isCurrent(requestId)) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		return { ok: false, stage: "shows", error: shows.error };
	}

	searchStorage.result = shows.data;
	if (genreStorage.ready) {
		rememberSuccessfulSearch({
			query,
			queryKey: normalizeQuery(query),
			result: shows.data,
		});
	}
	return { ok: true };
};
