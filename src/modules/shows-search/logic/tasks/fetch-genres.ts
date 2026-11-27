import type { BackendResult } from "~/shared/api/backend-client";
import { backendClient } from "~/shared/api/backend-client";

/** Жанры полной выдачи запроса, подготовленные бэкендом */
export const fetchGenres = (
	query: string,
): Promise<BackendResult<string[]>> => {
	return backendClient.getGenres({ query });
};
