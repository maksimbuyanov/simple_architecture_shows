import type { PaginatedResult } from "~/backend/contract/entities";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 20;

export function normalizePage(page?: number): number {
	return page && page > 0 ? Math.floor(page) : DEFAULT_PAGE;
}

export function normalizePageSize(pageSize?: number): number {
	return pageSize && pageSize > 0 ? Math.floor(pageSize) : DEFAULT_PAGE_SIZE;
}

/** Пагинация по полному набору данных — все итоги известны */
export function paginateKnown<T>(
	items: T[],
	page: number,
	pageSize: number,
): PaginatedResult<T> {
	const totalItems = items.length;
	const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
	const safePage = Math.min(page, totalPages);
	const start = (safePage - 1) * pageSize;

	return {
		items: items.slice(start, start + pageSize),
		page: safePage,
		pageSize,
		totalItems,
		totalPages,
		hasNext: safePage < totalPages,
		hasPrev: safePage > 1,
	};
}

/** Пагинация по окну каталога — полный размер выдачи неизвестен */
export function paginateUnknown<T>(
	items: T[],
	page: number,
	pageSize: number,
	hasNext: boolean,
): PaginatedResult<T> {
	return {
		items,
		page,
		pageSize,
		totalItems: null,
		totalPages: null,
		hasNext,
		hasPrev: page > 1,
	};
}
