import type { PaginatedResult, Show } from "~/backend/contract/entities";
import { genreStorage } from "~/pages/shows-search/storages/genres";
import { searchStorage } from "~/pages/shows-search/storages/shows";

export function makeShow(id: number, genres: string[] = ["Drama"]): Show {
	return {
		id,
		name: `Show ${id}`,
		genres,
		summary: null,
		image: null,
		rating: { average: null },
		premiered: null,
		status: "Running",
	};
}

export function makePage(items: Show[], page = 1): PaginatedResult<Show> {
	return {
		items,
		page,
		pageSize: 12,
		totalItems: items.length,
		totalPages: 1,
		hasNext: false,
		hasPrev: page > 1,
	};
}

export function resetStores() {
	searchStorage.query = "";
	searchStorage.result = null;
	searchStorage.status = "idle";
	searchStorage.lastSuccessful = null;
	genreStorage.genres = new Map();
	genreStorage.ready = false;
}
