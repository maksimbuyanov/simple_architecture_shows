import type { TvmazeShow } from "~/shared/api/tvmaze";

export interface ShowsSearchResultProps {
	status: string;
	requestResult: TvmazeShow[];
}
