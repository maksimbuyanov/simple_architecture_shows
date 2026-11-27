import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { rememberSuccessfulSearch } from "./remember-successful-search";
import { searchShows } from "./search-shows";
import type { ShowsActionResult } from "./types";

/**
 * Смена страницы выдачи. Жанры не перезапрашиваются;
 * в каталоге фильтр не применяется, даже если он сохранён скрытым.
 */
export const changeShowsPage = async (
	page: number,
): Promise<ShowsActionResult> => {
	const query = searchStorage.query;
	const hasGenres =
		query.trim().length > 0 && searchStorage.genresStatus === "ready";
	const selected = hasGenres ? genreStorage.selected : [];

	const requestId = searchStorage.beginRequest();
	searchStorage.status = "loading";

	const shows = await searchShows(query, selected, page);
	if (!searchStorage.isCurrentRequest(requestId)) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		searchStorage.status = searchStorage.result ? "success" : "error";
		return { ok: false, stage: "shows", error: shows.error };
	}

	searchStorage.result = shows.data;
	searchStorage.page = shows.data.page;
	searchStorage.status = "success";

	if (hasGenres) {
		rememberSuccessfulSearch({
			query,
			queryKey: normalizeQuery(query),
			page: shows.data.page,
			result: shows.data,
		});
	}
	return { ok: true };
};
