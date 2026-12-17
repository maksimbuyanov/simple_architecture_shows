import { searchRequestGuard } from "~/pages/shows-search/search-request-guard";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";
import { rememberSuccessfulSearch } from "~/pages/shows-search/tasks/remember-successful-search";
import { searchShows } from "~/pages/shows-search/tasks/search-shows";
import type { ShowsActionResult } from "~/pages/shows-search/tasks/types";

import { normalizeQuery } from "../utils/normalizeQuery";
import { fetchGenres } from "./fetch-genres";
import { replaceGenres } from "./replace-genres";
import { restoreSuccessfulSearch } from "./restore-successful-search";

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
	const requestId = searchRequestGuard.begin();
	if (signal?.aborted) {
		return { ok: true, stale: true };
	}

	if (query.length > 0 && restoreSuccessfulSearch(query)) {
		// Жанры к этому моменту принадлежат восстановленному поиску
		genreStorage.ready = genreStorage.genres.size > 0;
		return { ok: true };
	}

	const shows = await searchShows(query, [], 1);
	if (signal?.aborted || !searchRequestGuard.isCurrent(requestId)) {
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
		return { ok: true, empty: true };
	}

	const genres = await fetchGenres(query);
	if (signal?.aborted || !searchRequestGuard.isCurrent(requestId)) {
		return { ok: true, stale: true };
	}
	if (!genres.ok) {
		genreStorage.ready = false;
		applyPage();
		return { ok: false, stage: "genres", error: genres.error };
	}

	applyPage();
	replaceGenres(genres.data);
	rememberSuccessfulSearch({
		query,
		queryKey: normalizeQuery(query),
		result: pageResult,
	});
	return { ok: true };
};
