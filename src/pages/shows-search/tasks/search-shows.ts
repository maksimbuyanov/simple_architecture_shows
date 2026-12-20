import { backendClient } from "~/libs/backend-client";
import type {
	PaginatedResult,
	Show,
	BackendResult,
} from "~/libs/backend-client/types";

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
