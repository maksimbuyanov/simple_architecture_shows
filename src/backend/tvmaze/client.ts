import type { Show } from "../contract/entities";
import type { TvmazeSearchResult, TvmazeShow } from "./types";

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

/** Поиск шоу по строке (выдача целиком, без пагинации на стороне TVmaze) */
export async function searchShows(query: string): Promise<Show[]> {
	const data = await request<TvmazeSearchResult[]>(
		`/search/shows?q=${encodeURIComponent(query)}`,
	);
	return data.map((item) => mapShow(item.show));
}

/** Одно шоу по id */
export async function fetchShowById(id: number): Promise<Show> {
	const data = await request<TvmazeShow>(`/shows/${id}`);
	return mapShow(data);
}
