import type { PaginatedResult, Show } from "~/libs/backend-client/types";

export interface ShowsSearchResultProps {
	pageResult: PaginatedResult<Show> | null;
	onPageChange: (page: number) => void;
}
