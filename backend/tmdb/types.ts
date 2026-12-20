/** Типы ответов TMDB API (сырой формат внешнего сервиса). */

export interface TmdbGenre {
	id: number;
	name: string;
}

/**
 * TV-шоу в выдаче search/discover: жанры приходят только id (`genre_ids`),
 * статуса в списках нет (он есть только в детальном ответе `/tv/{id}`).
 */
export interface TmdbTvSummary {
	id: number;
	name: string;
	genre_ids: number[];
	overview: string;
	poster_path: string | null;
	vote_average: number;
	vote_count: number;
	first_air_date: string;
}

/** TV-шоу в детальном ответе `/tv/{id}`: жанры объектами + статус */
export interface TmdbTvDetails {
	id: number;
	name: string;
	genres: TmdbGenre[];
	overview: string;
	poster_path: string | null;
	vote_average: number;
	vote_count: number;
	first_air_date: string;
	status: string;
}

export interface TmdbPage<T> {
	page: number;
	results: T[];
	total_pages: number;
	total_results: number;
}
