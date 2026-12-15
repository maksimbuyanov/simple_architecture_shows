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
import {
	discoverShows,
	fetchGenres,
	fetchShowById,
	mapShow,
	searchShows,
} from "../tmdb/client";
import type { TmdbPage, TmdbTvSummary } from "../tmdb/types";
import { normalizePage, normalizePageSize, paginateKnown } from "./paginate";

/**
 * Бизнес-логика каталога: поиск/листание, фильтрация по жанрам, пагинация.
 * Все обращения к TMDB идут через 5-минутный кеш в IndexedDB.
 * Каждое полученное от TMDB шоу индексируется по id — избранное берёт
 * данные шоу из этого индекса, а не доверяет данным клиента.
 */

/** TMDB отдаёт search/discover страницами фиксированного размера — по 20 */
const TMDB_PAGE_SIZE = 20;

/**
 * Сколько страниц поиска перебирается для жанров и жанровой фильтрации.
 * Жанры считаются по первым MAX_SEARCH_PAGES страницам выдачи; это осознанное
 * ограничение, чтобы не перебирать сотни страниц на «широких» запросах.
 */
const MAX_SEARCH_PAGES = 25;

const showKey = (id: number) => `tmdb:show:${id}`;

export async function getShows(
	params: GetShowsParams,
): Promise<PaginatedResult<Show>> {
	const page = normalizePage(params.page);
	const pageSize = normalizePageSize(params.pageSize);
	const genres = params.genres ?? [];
	const query = params.query?.trim() ?? "";

	return query
		? searchMode(query, genres, page, pageSize)
		: browseMode(page, pageSize);
}

function filterByGenres(shows: Show[], genres: string[]): Show[] {
	if (genres.length === 0) {
		return shows;
	}
	const wanted = new Set(genres);
	return shows.filter((show) => show.genres.some((genre) => wanted.has(genre)));
}

/**
 * Уникальные жанры поисковой выдачи, в порядке первого появления.
 * Пустой query — режим каталога, жанры в нём не показываются.
 */
export async function getGenres(params: GetGenresParams): Promise<string[]> {
	const query = params.query.trim();
	if (query.length === 0) {
		return [];
	}

	const shows = await loadFullSearch(query);
	const genres = new Set<string>();
	for (const show of shows) {
		for (const genre of show.genres) {
			genres.add(genre);
		}
	}
	return [...genres];
}

/** Кеш: свежая запись (моложе 5 минут) — из IndexedDB, иначе TMDB + обновление */
async function cached<T>(key: string, loader: () => Promise<T>): Promise<T> {
	const fresh = await getFreshPayload<T>(key);
	if (fresh !== null) {
		return fresh;
	}
	const payload = await loader();
	await setPayload(key, payload);
	return payload;
}

/** Индексация каждого шоу по id при загрузке из TMDB */
async function indexShows(shows: Show[]): Promise<void> {
	await Promise.all(shows.map((show) => setPayload(showKey(show.id), show)));
}

/** Карта id жанра → название (кэшируется 5 минут) */
async function loadGenreNames(): Promise<Map<number, string>> {
	return cached("tmdb:genre-names", async () => {
		const genres = await fetchGenres();
		return new Map(genres.map((genre) => [genre.id, genre.name]));
	});
}

/**
 * Шоу по id для избранного: сначала индекс кеша (без учёта TTL),
 * при промахе — детальный запрос TMDB и индексация.
 */
export async function resolveShow(id: number): Promise<Show | null> {
	const cachedShow = await getPayload<Show>(showKey(id));
	if (cachedShow) {
		return cachedShow;
	}
	try {
		const show = mapShow(await fetchShowById(id), new Map());
		await indexShows([show]);
		return show;
	} catch {
		return null;
	}
}

/** Страница search/discover → доменные шоу + общий размер выдачи */
async function loadTvPage(
	key: string,
	loader: () => Promise<TmdbPage<TmdbTvSummary>>,
	genreNames: ReadonlyMap<number, string>,
): Promise<{ items: Show[]; totalResults: number }> {
	return cached(key, async () => {
		const page = await loader();
		const items = page.results.map((tv) => mapShow(tv, genreNames));
		await indexShows(items);
		return { items, totalResults: page.total_results };
	});
}

function loadSearchPage(
	query: string,
	page: number,
	genreNames: ReadonlyMap<number, string>,
) {
	return loadTvPage(
		`tmdb:search:${query.toLowerCase()}:${page}`,
		() => searchShows(query, page),
		genreNames,
	);
}

function loadDiscoverPage(
	page: number,
	genreNames: ReadonlyMap<number, string>,
) {
	return loadTvPage(
		`tmdb:discover:${page}`,
		() => discoverShows(page),
		genreNames,
	);
}

/** Полная поисковая выдача (первые MAX_SEARCH_PAGES страниц) для жанров и фильтра */
async function loadFullSearch(query: string): Promise<Show[]> {
	return cached(`tmdb:search-all:${query.toLowerCase()}`, async () => {
		const genreNames = await loadGenreNames();
		const first = await searchShows(query, 1);
		const pageCount = Math.min(first.total_pages, MAX_SEARCH_PAGES);
		const pages: TmdbPage<TmdbTvSummary>[] = [first];
		for (let page = 2; page <= pageCount; page += 1) {
			pages.push(await searchShows(query, page));
		}
		const shows = pages.flatMap((page) =>
			page.results.map((tv) => mapShow(tv, genreNames)),
		);
		await indexShows(shows);
		return shows;
	});
}

/** Пагинация с известным общим размером (TMDB отдаёт total_results) */
function knownResult(
	items: Show[],
	page: number,
	pageSize: number,
	totalItems: number,
): PaginatedResult<Show> {
	const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
	return {
		items,
		page,
		pageSize,
		totalItems,
		totalPages,
		hasNext: page < totalPages,
		hasPrev: page > 1,
	};
}

/**
 * Вырезает окно pageSize из фиксированных 20-элементных страниц TMDB.
 * Общий размер берётся из total_results ответа, поэтому пагинация точная.
 */
async function windowPage(
	page: number,
	pageSize: number,
	loadPage: (
		providerPage: number,
	) => Promise<{ items: Show[]; totalResults: number }>,
): Promise<PaginatedResult<Show>> {
	const globalOffset = (page - 1) * pageSize;
	const providerPage = Math.floor(globalOffset / TMDB_PAGE_SIZE) + 1;
	const offset = globalOffset % TMDB_PAGE_SIZE;

	const first = await loadPage(providerPage);
	let pool = first.items.slice(offset);

	// Добираем из следующей страницы TMDB, чтобы окно было полным
	if (pool.length < pageSize) {
		const extra = await loadPage(providerPage + 1).catch(() => null);
		pool = pool.concat(extra?.items ?? []);
	}

	return knownResult(
		pool.slice(0, pageSize),
		page,
		pageSize,
		first.totalResults,
	);
}

/** Поиск без фильтра: нативная пагинация TMDB, выдачу не режем по жанрам */
async function searchWithoutFilter(
	query: string,
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	const genreNames = await loadGenreNames();
	return windowPage(page, pageSize, (providerPage) =>
		loadSearchPage(query, providerPage, genreNames),
	);
}

/** Поиск: без жанров — нативно, с жанрами — фильтруем полную выдачу сами */
async function searchMode(
	query: string,
	genres: string[],
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	if (genres.length === 0) {
		return searchWithoutFilter(query, page, pageSize);
	}
	const all = await loadFullSearch(query);
	return paginateKnown(filterByGenres(all, genres), page, pageSize);
}

/** Каталог: популярные сериалы с нативной пагинацией TMDB */
async function browseMode(
	page: number,
	pageSize: number,
): Promise<PaginatedResult<Show>> {
	const genreNames = await loadGenreNames();
	return windowPage(page, pageSize, (providerPage) =>
		loadDiscoverPage(providerPage, genreNames),
	);
}
