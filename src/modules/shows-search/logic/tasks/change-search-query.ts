import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { searchStorage } from "~/modules/shows-search/storages/shows";

import { fetchGenres } from "./fetch-genres";
import { rememberSuccessfulSearch } from "./remember-successful-search";
import { replaceGenres } from "./replace-genres";
import { restoreSuccessfulSearch } from "./restore-successful-search";
import { searchShows } from "./search-shows";
import type { ShowsActionResult } from "./types";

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
	const requestId = searchStorage.beginRequest();
	if (signal?.aborted) {
		return { ok: true, stale: true };
	}

	if (query.length > 0 && restoreSuccessfulSearch(query)) {
		return { ok: true };
	}

	const previousStatus = searchStorage.status;
	const previousGenresStatus = searchStorage.genresStatus;
	const finishStale = (): ShowsActionResult => {
		if (signal?.aborted && searchStorage.isCurrentRequest(requestId)) {
			searchStorage.status = previousStatus;
			searchStorage.genresStatus = previousGenresStatus;
		}
		return { ok: true, stale: true };
	};

	searchStorage.status = "loading";
	searchStorage.genresStatus = query.length === 0 ? "idle" : "loading";

	const shows = await searchShows(query, [], 1);
	if (signal?.aborted || !searchStorage.isCurrentRequest(requestId)) {
		return finishStale();
	}
	if (!shows.ok) {
		searchStorage.query = query;
		searchStorage.status = "error";
		searchStorage.genresStatus = "idle";
		return { ok: false, stage: "shows", error: shows.error };
	}

	const pageResult = shows.data;
	if (query.length === 0) {
		searchStorage.query = "";
		searchStorage.result = pageResult;
		searchStorage.page = pageResult.page;
		searchStorage.status = "success";
		searchStorage.genresStatus = "idle";
		return { ok: true };
	}

	if (pageResult.items.length === 0) {
		searchStorage.query = query;
		searchStorage.result = pageResult;
		searchStorage.page = pageResult.page;
		searchStorage.status = "success";
		searchStorage.genresStatus = "idle";
		return { ok: true, empty: true };
	}

	const genres = await fetchGenres(query);
	if (signal?.aborted || !searchStorage.isCurrentRequest(requestId)) {
		return finishStale();
	}
	if (!genres.ok) {
		searchStorage.query = query;
		searchStorage.result = pageResult;
		searchStorage.page = pageResult.page;
		searchStorage.status = "success";
		searchStorage.genresStatus = "error";
		return { ok: false, stage: "genres", error: genres.error };
	}

	searchStorage.query = query;
	searchStorage.result = pageResult;
	searchStorage.page = pageResult.page;
	searchStorage.status = "success";
	replaceGenres(genres.data);
	rememberSuccessfulSearch({
		query,
		queryKey: normalizeQuery(query),
		page: pageResult.page,
		result: pageResult,
	});
	searchStorage.genresStatus = "ready";
	return { ok: true };
};
