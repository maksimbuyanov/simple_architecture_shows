/** Типы ответов TVmaze API (сырой формат внешнего сервиса). */

export interface TvmazeShow {
	id: number;
	name: string;
	genres: string[];
	summary: string | null;
	image: { medium: string; original: string } | null;
	rating: { average: number | null };
	premiered: string | null;
	status: string;
}

export interface TvmazeSearchResult {
	score: number;
	show: TvmazeShow;
}
