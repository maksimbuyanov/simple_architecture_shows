import type { PaginatedResult, Show } from "~/libs/backend-client/types";
import { track } from "~/libs/analytics";
import { genreStorage } from "~/routes/shows-search/storages/genres";
import { searchStorage } from "~/routes/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/routes/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/routes/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/routes/shows-search/tasks/types";
import { normalizeQuery } from "~/routes/shows-search/utils/normalizeQuery";
import { beginSearchRequest } from "~/routes/shows-search/utils/search-request";

import { fetchGenres } from "./fetch-genres";
import { replaceGenres } from "./replace-genres";
import { restoreSuccessfulSearch } from "./restore-successful-search";

function trackSearchExecuted(
	query: string,
	result: PaginatedResult<Show> | null,
): void {
	if (query.length === 0) {
		return;
	}
	track("searchExecuted", {
		query,
		page: result?.page ?? 1,
		totalItems: result?.totalItems ?? null,
	});
}

/**
 * Смена поискового запроса.
 * Пустой query — каталог без жанров. Возврат к последнему успешному поиску
 * восстанавливает экран без запросов. Иначе сначала выдача, потом жанры.
 */
export const changeSearchQuery = async (
	input: string,
	signal?: AbortSignal,
): Promise<ShowsActionResult> => {
	const query = input.trim();
	const requestSignal = beginSearchRequest();
	const isStale = () => requestSignal.aborted || Boolean(signal?.aborted);
	if (isStale()) {
		return { ok: true, stale: true };
	}

	if (query.length > 0 && restoreSuccessfulSearch(query)) {
		// Жанры к этому моменту принадлежат восстановленному поиску
		genreStorage.ready = genreStorage.genres.size > 0;
		trackSearchExecuted(query, searchStorage.result);
		return { ok: true };
	}

	const shows = await searchShows(query, [], 1);
	if (isStale()) {
		return { ok: true, stale: true };
	}
	if (!shows.ok) {
		searchStorage.query = query;
		genreStorage.ready = false;
		return { ok: false, stage: "shows", error: shows.error };
	}

	const pageResult = shows.data;
	const applyPage = () => {
		searchStorage.query = query;
		searchStorage.result = pageResult;
	};

	if (query.length === 0) {
		genreStorage.ready = false;
		applyPage();
		return { ok: true };
	}
	if (pageResult.items.length === 0) {
		genreStorage.ready = false;
		applyPage();
		trackSearchExecuted(query, pageResult);
		return { ok: true, empty: true };
	}

	const genres = await fetchGenres(query);
	if (isStale()) {
		return { ok: true, stale: true };
	}
	if (!genres.ok) {
		genreStorage.ready = false;
		applyPage();
		trackSearchExecuted(query, pageResult);
		return { ok: false, stage: "genres", error: genres.error };
	}

	applyPage();
	replaceGenres(genres.data);
	rememberSuccessfulSearch({
		query,
		queryKey: normalizeQuery(query),
		result: pageResult,
	});
	trackSearchExecuted(query, pageResult);
	return { ok: true };
};
