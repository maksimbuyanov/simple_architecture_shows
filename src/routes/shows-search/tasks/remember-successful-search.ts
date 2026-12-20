import type { SuccessfulSearch } from "../storages/shows";
import { searchStorage } from "../storages/shows";

/** Запомнить состояние последнего поиска с непустой выдачей */
export const rememberSuccessfulSearch = (snapshot: SuccessfulSearch) => {
	searchStorage.lastSuccessful = snapshot;
};
