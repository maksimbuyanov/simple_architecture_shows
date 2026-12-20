import { track } from "~/libs/analytics";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/routes/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/routes/shows-search/tasks/types";
import { normalizeQuery } from "~/routes/shows-search/utils/normalizeQuery";
import { beginSearchRequest } from "~/routes/shows-search/utils/search-request";

/**
 * Смена страницы выдачи. Жанры не перезапрашиваются;
 * в каталоге фильтр не применяется, даже если он сохранён скрытым.
 */
export const changeShowsPage = async (
	page: number,
): Promise<ShowsActionResult> => {
	const query = searchStorage.query;
	const selected = genreStorage.ready ? genreStorage.selected : [];
	const previousPage = searchStorage.result?.page ?? 1;

	const requestSignal = beginSearchRequest();
	const shows = await searchShows(query, selected, page);
	if (requestSignal.aborted) {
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
	track("pageChanged", { from: previousPage, to: page });
	return { ok: true };
};
