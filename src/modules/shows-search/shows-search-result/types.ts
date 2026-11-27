import type { PaginatedResult, Show } from "~/backend/contract/entities";

import type { SearchStatus } from "../logic/usePresenter";

export interface ShowsSearchResultProps {
	status: SearchStatus;
	pageResult: PaginatedResult<Show> | null;
	onPageChange: (page: number) => void;
}
