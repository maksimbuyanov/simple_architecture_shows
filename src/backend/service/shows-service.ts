import type {
	GetGenresParams,
	GetShowsParams,
	PaginatedResult,
	Show,
} from "../contract/entities";
import {
	getFreshPayload,
	getPayload,
	setPayload,
} from "../repository/cache-repository";
import { fetchShowById, fetchShowsPage, searchShows } from "../tvmaze/client";
import {
	normalizePage,
	normalizePageSize,
	paginateKnown,
	paginateUnknown,
} from "./paginate";

/**
 * Бизнес-логика каталога: поиск/листание, фильтрация по жанрам, пагинация.
 * Все обращения к TVmaze идут через 5-минутный кеш в IndexedDB.
 * Каждое полученное от TVmaze шоу индексируется по id — избранное берёт
 * данные шоу из этого индекса, а не доверяет данным клиента.
 */

/** TVmaze отдаёт каталог страницами по 250 шоу */
const TVMAZE_PAGE_SIZE = 250;

const showKey = (id: number) => `tvmaze:show:${id}`;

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

/**
 * Уникальные жанры полной выдачи запроса, в порядке первого появления.
 * Пустой query — режим каталога, жанры в нём не показываются.
 */
export async function getGenres(params: GetGenresParams): Promise<string[]> {
	const query = params.query.trim();
	if (query.length === 0) {
		return [];
	}

	const shows = await loadSearch(query);
	const genres = new Set<string>();
	for (const show of shows) {
		for (const genre of show.genres) {
			genres.add(genre);
		}
	}
	return [...genres];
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

/** Индексация каждого шоу по id при загрузке из TVmaze */
async function indexShows(shows: Show[]): Promise<void> {
	await Promise.all(shows.map((show) => setPayload(showKey(show.id), show)));
}

/**
 * Шоу по id для избранного: сначала индекс кеша (без учёта TTL),
 * при промахе — догружаем из TVmaze и индексируем.
 */
export async function resolveShow(id: number): Promise<Show | null> {
	const cachedShow = await getPayload<Show>(showKey(id));
	if (cachedShow) {
		return cachedShow;
	}
	try {
		const show = await fetchShowById(id);
		await indexShows([show]);
		return show;
	} catch {
		return null;
	}
}

async function loadSearch(query: string): Promise<Show[]> {
	return cached(`tvmaze:shows-by-name:${query.toLowerCase()}`, async () => {
		const shows = await searchShows(query);
		await indexShows(shows);
		return shows;
	});
}

async function loadShowsPage(page: number): Promise<Show[]> {
	return cached(`tvmaze:shows-page:${page}`, async () => {
		const shows = await fetchShowsPage(page);
		await indexShows(shows);
		return shows;
	});
}

/** Поиск: `/shows?q=` отдаёт совпадения целиком — фильтруем и режем на страницы сами */
async function searchMode(
	query: string,
	genres: string[],
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	const all = await loadSearch(query);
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

	let pool = filterByGenres(await loadShowsPage(tvmazePage), genres).slice(
		offset,
	);

	// Добираем из следующей страницы TVmaze, чтобы окно было полным
	if (pool.length < pageSize) {
		const extra = filterByGenres(
			await loadShowsPage(tvmazePage + 1).catch(() => []),
			genres,
		);
		pool = pool.concat(extra);
	}

	const items = pool.slice(0, pageSize);
	return paginateUnknown(items, page, pageSize, items.length === pageSize);
}
