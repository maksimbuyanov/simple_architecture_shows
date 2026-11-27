import type { PaginatedResult, Show } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/shared/api/backend-client";

export const PAGE_SIZE = 12;

/** Получить страницу шоу: поиск, фильтрация по жанрам и пагинация на backend */
export async function searchShows(
	query: string,
	genres: string[],
	page: number,
): Promise<BackendResult<PaginatedResult<Show>>> {
	return backendClient.getShows({
		query: query || undefined,
		genres: genres.length > 0 ? genres : undefined,
		page,
		pageSize: PAGE_SIZE,
	});
}
