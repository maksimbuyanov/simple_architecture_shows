import { normalizeQuery } from "~/core/EmptyQueryRegistry";
import { genreStorage } from "~/modules/shows-search/storages/genres";
import { searchStorage } from "~/modules/shows-search/storages/shows";

/**
 * Вернуть экран к последнему поиску с непустой выдачей без запросов.
 * Жанры и фильтр к этому моменту уже лежат в хранилище.
 */
export const restoreSuccessfulSearch = (query: string): boolean => {
	const snapshot = searchStorage.lastSuccessful;
	if (!snapshot || snapshot.queryKey !== normalizeQuery(query)) {
		return false;
	}

	searchStorage.query = snapshot.query;
	searchStorage.result = snapshot.result;
	searchStorage.page = snapshot.page;
	searchStorage.status = "success";
	searchStorage.genresStatus = genreStorage.genres.size > 0 ? "ready" : "idle";
	return true;
};
