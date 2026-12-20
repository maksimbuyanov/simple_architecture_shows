import { searchStorage } from "~/routes/shows-search/storages/shows";
import { normalizeQuery } from "~/routes/shows-search/utils/normalizeQuery";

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
	return true;
};
