import type {
	GetShowsParams,
	PaginatedResult,
	Show,
} from "~/backend/contract/entities";
import {
	getFreshPayload,
	setPayload,
} from "~/backend/repository/cache-repository";
import { fetchShowsPage, searchShows } from "~/backend/tvmaze/client";
import {
	normalizePage,
	normalizePageSize,
	paginateKnown,
	paginateUnknown,
} from "./paginate";

/**
 * Бизнес-логика каталога: поиск/листание, фильтрация по жанрам, пагинация.
 * Все обращения к TVmaze идут через 5-минутный кеш в IndexedDB.
 */

/** TVmaze отдаёт каталог страницами по 250 шоу */
const TVMAZE_PAGE_SIZE = 250;

export async function getShows(
	params: GetShowsParams,
): Promise<PaginatedResult<Show>> {
	const page = normalizePage(params.page);
	const pageSize = normalizePageSize(params.pageSize);
	const genres = params.genres ?? [];
	const query = params.query?.trim() ?? "";

	return query
		? searchMode(query, genres, page, pageSize)
		: browseMode(genres, page, pageSize);
}

function filterByGenres(shows: Show[], genres: string[]): Show[] {
	if (genres.length === 0) {
		return shows;
	}
	const wanted = new Set(genres);
	return shows.filter((show) => show.genres.some((genre) => wanted.has(genre)));
}

/** Кеш: свежая запись (моложе 5 минут) — из IndexedDB, иначе TVmaze + обновление */
async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
	const fresh = await getFreshPayload<T>(key);
	if (fresh !== null) {
		return fresh;
	}
	const payload = await loader();
	await setPayload(key, payload);
	return payload;
}

/** Поиск: TVmaze возвращает выдачу целиком — фильтруем и режем на страницы сами */
async function searchMode(
	query: string,
	genres: string[],
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	const all = await cached(`tvmaze:search:${query.toLowerCase()}`, () =>
		searchShows(query),
	);
	return paginateKnown(filterByGenres(all, genres), page, pageSize);
}

/** Каталог: вырезаем окно pageSize из 250-элементных страниц TVmaze */
async function browseMode(
	genres: string[],
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	const globalOffset = (page - 1) * pageSize;
	const tvmazePage = Math.floor(globalOffset / TVMAZE_PAGE_SIZE);
	const offset = globalOffset % TVMAZE_PAGE_SIZE;

	let pool = filterByGenres(
		await cached(`tvmaze:shows-page:${tvmazePage}`, () =>
			fetchShowsPage(tvmazePage),
		),
		genres,
	).slice(offset);

	// Добираем из следующей страницы TVmaze, чтобы окно было полным
	if (pool.length < pageSize) {
		const extra = filterByGenres(
			await cached(`tvmaze:shows-page:${tvmazePage + 1}`, () =>
				fetchShowsPage(tvmazePage + 1).catch(() => []),
			),
			genres,
		);
		pool = pool.concat(extra);
	}

	const items = pool.slice(0, pageSize);
	return paginateUnknown(items, page, pageSize, items.length === pageSize);
}
