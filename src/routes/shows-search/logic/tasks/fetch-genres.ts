import { backendClient } from "~/libs/backend-client";
import type { BackendResult } from "~/libs/backend-client/types";

/** Жанры полной выдачи запроса, подготовленные бэкендом */
export const fetchGenres = (
	query: string,
): Promise<BackendResult<string[]>> => {
	return backendClient.getGenres({ query });
};
