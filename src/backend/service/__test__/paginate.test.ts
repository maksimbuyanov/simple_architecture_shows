import { describe, expect, it } from "vitest";

import {
	normalizePage,
	normalizePageSize,
	paginateKnown,
	paginateUnknown,
} from "../paginate";

describe("normalizePage / normalizePageSize", () => {
	it("подставляет значения по умолчанию", () => {
		expect(normalizePage(undefined)).toBe(1);
		expect(normalizePageSize(undefined)).toBe(20);
	});

	it("отсекает некорректные значения", () => {
		expect(normalizePage(0)).toBe(1);
		expect(normalizePage(-5)).toBe(1);
		expect(normalizePage(2.7)).toBe(2);
		expect(normalizePageSize(0)).toBe(20);
	});
});

describe("paginateKnown — пагинация по полному набору", () => {
	const items = [1, 2, 3, 4, 5];

	it("возвращает срез и корректные итоги", () => {
		expect(paginateKnown(items, 1, 2)).toEqual({
			items: [1, 2],
			page: 1,
			pageSize: 2,
			totalItems: 5,
			totalPages: 3,
			hasNext: true,
			hasPrev: false,
		});
	});

	it("последняя страница без hasNext", () => {
		const result = paginateKnown(items, 3, 2);
		expect(result.items).toEqual([5]);
		expect(result.hasNext).toBe(false);
		expect(result.hasPrev).toBe(true);
	});

	it("клампит страницу за пределами диапазона", () => {
		const result = paginateKnown(items, 99, 2);
		expect(result.page).toBe(3);
		expect(result.items).toEqual([5]);
	});

	it("пустой набор — одна пустая страница", () => {
		const result = paginateKnown([], 1, 20);
		expect(result).toMatchObject({
			items: [],
			totalItems: 0,
			totalPages: 1,
			hasNext: false,
		});
	});
});

describe("paginateUnknown — окно каталога без итогов", () => {
	it("отдаёт null-итоги и внешний hasNext", () => {
		expect(paginateUnknown([1, 2], 2, 2, true)).toEqual({
			items: [1, 2],
			page: 2,
			pageSize: 2,
			totalItems: null,
			totalPages: null,
			hasNext: true,
			hasPrev: true,
		});
	});

	it("первая страница без hasPrev", () => {
		expect(paginateUnknown([1], 1, 20, false).hasPrev).toBe(false);
	});
});
