import type { BackendResult } from "~/libs/backend-client";
import { backendClient } from "~/libs/backend-client";

/** Жанры полной выдачи запроса, подготовленные бэкендом */
export const fetchGenres = (
	query: string,
): Promise<BackendResult<string[]>> => {
	return backendClient.getGenres({ query });
};
