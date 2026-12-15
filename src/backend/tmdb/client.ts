import type { Show } from "../contract/entities";
import type {
	TmdbGenre,
	TmdbPage,
	TmdbTvDetails,
	TmdbTvSummary,
} from "./types";

/**
 * Клиент TMDB API — единственная точка выхода наружу.
 * Вызывается только из Service Worker; UI до него не дотягивается.
 */

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

/**
 * Ключ бесплатного аккаунта TMDB.
 * Задаётся через `.env.local`: `VITE_TMDB_API_KEY=...`.
 */
const API_KEY = import.meta.env.VITE_TMDB_API_KEY ?? "";

async function request<T>(path: string): Promise<T> {
	const separator = path.includes("?") ? "&" : "?";
	const response = await fetch(
		`${BASE_URL}${path}${separator}api_key=${API_KEY}`,
	);
	if (!response.ok) {
		throw new Error(`TMDB request failed: ${response.status}`);
	}
	return (await response.json()) as T;
}

function resolveGenres(
	tv: TmdbTvSummary | TmdbTvDetails,
	genreNames: ReadonlyMap<number, string>,
): string[] {
	if ("genres" in tv) {
		return tv.genres.map((genre) => genre.name);
	}
	return tv.genre_ids
		.map((id) => genreNames.get(id))
		.filter((name): name is string => name !== undefined);
}

function buildImage(posterPath: string | null): Show["image"] {
	return posterPath
		? {
				medium: `${IMAGE_BASE_URL}/w342${posterPath}`,
				original: `${IMAGE_BASE_URL}/original${posterPath}`,
			}
		: null;
}

/** Сырой ответ TMDB → доменный Show контракта */
export function mapShow(
	tv: TmdbTvSummary | TmdbTvDetails,
	genreNames: ReadonlyMap<number, string>,
): Show {
	return {
		id: tv.id,
		name: tv.name,
		genres: resolveGenres(tv, genreNames),
		summary: tv.overview || null,
		image: buildImage(tv.poster_path),
		rating: { average: tv.vote_count > 0 ? tv.vote_average : null },
		premiered: tv.first_air_date || null,
		status: "status" in tv ? tv.status : "",
	};
}

/** Поиск сериалов по названию с нативной пагинацией */
export function searchShows(
	query: string,
	page: number,
): Promise<TmdbPage<TmdbTvSummary>> {
	return request(`/search/tv?query=${encodeURIComponent(query)}&page=${page}`);
}

/** Каталог: популярные сериалы, страницами по 20 */
export function discoverShows(page: number): Promise<TmdbPage<TmdbTvSummary>> {
	return request(`/discover/tv?sort_by=popularity.desc&page=${page}`);
}

/** Одно шоу по id (полные данные, включая статус) */
export function fetchShowById(id: number): Promise<TmdbTvDetails> {
	return request(`/tv/${id}`);
}

/** Список жанров: id → название */
export async function fetchGenres(): Promise<TmdbGenre[]> {
	const data = await request<{ genres: TmdbGenre[] }>(`/genre/tv/list`);
	return data.genres;
}
