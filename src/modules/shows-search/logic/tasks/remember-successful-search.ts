import type { SuccessfulSearch } from "~/modules/shows-search/storages/shows";
import { searchStorage } from "~/modules/shows-search/storages/shows";

/** Запомнить состояние последнего поиска с непустой выдачей */
export const rememberSuccessfulSearch = (snapshot: SuccessfulSearch) => {
	searchStorage.lastSuccessful = snapshot;
};
