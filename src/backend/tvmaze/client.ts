import type { Show } from "../contract/entities";
import type { TvmazeShow } from "./types";

/**
 * Клиент TVmaze API — единственная точка выхода наружу.
 * Вызывается только из Service Worker; UI до него не дотягивается.
 */

const BASE_URL = "https://api.tvmaze.com";

async function request<T>(path: string): Promise<T> {
	const response = await fetch(`${BASE_URL}${path}`);
	if (!response.ok) {
		throw new Error(`TVmaze request failed: ${response.status}`);
	}
	return (await response.json()) as T;
}

function mapShow(show: TvmazeShow): Show {
	return {
		id: show.id,
		name: show.name,
		genres: show.genres,
		summary: show.summary,
		image: show.image,
		rating: show.rating,
		premiered: show.premiered,
		status: show.status,
	};
}

/** Страница каталога TVmaze (250 шоу на страницу) */
export async function fetchShowsPage(page: number): Promise<Show[]> {
	const data = await request<TvmazeShow[]>(`/shows?page=${page}`);
	return data.map(mapShow);
}

/**
 * Поиск шоу по названию через индекс каталога.
 * `/shows?q=` отдаёт совпадения целиком; на страницы по 12 их режет Service Worker.
 */
export async function searchShows(query: string): Promise<Show[]> {
	const data = await request<TvmazeShow[]>(
		`/shows?q=${encodeURIComponent(query)}`,
	);
	return data.map(mapShow);
}

/** Одно шоу по id */
export async function fetchShowById(id: number): Promise<Show> {
	const data = await request<TvmazeShow>(`/shows/${id}`);
	return mapShow(data);
}
