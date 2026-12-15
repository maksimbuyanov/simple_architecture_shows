import type { SuccessfulSearch } from "~/pages/shows-search/storages/shows";
import { searchStorage } from "~/pages/shows-search/storages/shows";

/** Запомнить состояние последнего поиска с непустой выдачей */
export const rememberSuccessfulSearch = (snapshot: SuccessfulSearch) => {
	searchStorage.lastSuccessful = snapshot;
};
