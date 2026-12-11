import type { PaginatedResult, Show } from "~/backend/contract/entities";

export interface ShowsSearchResultProps {
	pageResult: PaginatedResult<Show> | null;
	onPageChange: (page: number) => void;
}
