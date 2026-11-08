import type { TvmazeShow } from "../../shared/api/tvmaze";

export type SearchStatus = "idle" | "loading" | "success" | "error";

export interface ShowsSearchSnapshot {
	query: string;
	status: SearchStatus;
	error: string | null;
	genres: string[];
	selectedGenre: string | null;
	page: number;
	totalPages: number;
	pagedShows: TvmazeShow[];
	totalCount: number;
	filteredCount: number;
}

export const PAGE_SIZE = 3;
