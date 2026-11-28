import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "../contract/entities";
import {
	countFavorites,
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "../repository/favorites-repository";
import { login, resetSession } from "./auth-service";
import {
	addFavorite,
	deleteFavorite,
	getFavorites,
	getFavoritesCount,
} from "./favorites-service";
import { resolveShow } from "./shows-service";

vi.mock("~/backend/repository/favorites-repository", () => ({
	countFavorites: vi.fn(),
	deleteFavorite: vi.fn(),
	getAllFavorites: vi.fn(),
	putFavorite: vi.fn(),
}));

vi.mock("./shows-service", () => ({
	resolveShow: vi.fn(),
}));

const EMAIL = "user@example.com";

const mockedPut = vi.mocked(putFavorite);
const mockedDelete = vi.mocked(deleteFavoriteRecord);
const mockedCount = vi.mocked(countFavorites);
const mockedGetAll = vi.mocked(getAllFavorites);
const mockedResolve = vi.mocked(resolveShow);

const show: Show = {
	id: 42,
	name: "Dark",
	genres: ["Drama"],
	summary: null,
	image: null,
	rating: { average: 9 },
	premiered: null,
	status: "Ended",
};

beforeEach(async () => {
	vi.clearAllMocks();
	resetSession();
	await login({ email: "  User@Example.com " });
	mockedPut.mockResolvedValue(undefined);
	mockedDelete.mockResolvedValue(undefined);
});

describe("addFavorite", () => {
	it("резолвит шоу по id, сохраняет и возвращает счётчик", async () => {
		mockedResolve.mockResolvedValue(show);
		mockedCount.mockResolvedValue(3);

		const result = await addFavorite({ id: 42 });

		expect(mockedResolve).toHaveBeenCalledWith(42);
		expect(mockedPut).toHaveBeenCalledWith(EMAIL, show);
		expect(mockedCount).toHaveBeenCalledWith(EMAIL);
		expect(result).toEqual({ favoritesCount: 3 });
	});

	it("бросает ошибку, если шоу не удалось получить", async () => {
		mockedResolve.mockResolvedValue(null);

		await expect(addFavorite({ id: 42 })).rejects.toThrow(
			"Не удалось получить шоу",
		);
		expect(mockedPut).not.toHaveBeenCalled();
	});
});

describe("deleteFavorite", () => {
	it("удаляет по id и возвращает актуальный счётчик", async () => {
		mockedCount.mockResolvedValue(2);

		const result = await deleteFavorite({ id: 42 });

		expect(mockedDelete).toHaveBeenCalledWith(EMAIL, 42);
		expect(mockedCount).toHaveBeenCalledWith(EMAIL);
		expect(result).toEqual({ favoritesCount: 2 });
	});
});

describe("getFavorites", () => {
	it("возвращает шоу текущего пользователя", async () => {
		mockedGetAll.mockResolvedValue([
			{ email: EMAIL, id: 42, show, addedAt: 1000 },
			{ email: EMAIL, id: 7, show: { ...show, id: 7 }, addedAt: 900 },
		]);

		const result = await getFavorites();

		expect(mockedGetAll).toHaveBeenCalledWith(EMAIL);
		expect(result.map((item) => item.id)).toEqual([42, 7]);
	});

	it("возвращает счётчик текущего пользователя", async () => {
		mockedCount.mockResolvedValue(4);

		await expect(getFavoritesCount()).resolves.toBe(4);
		expect(mockedCount).toHaveBeenCalledWith(EMAIL);
	});
});

describe("гость", () => {
	beforeEach(() => {
		resetSession();
	});

	it("не может добавить шоу в избранное", async () => {
		await expect(addFavorite({ id: 42 })).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
		expect(mockedPut).not.toHaveBeenCalled();
	});

	it("не может удалить шоу или прочитать список", async () => {
		await expect(deleteFavorite({ id: 42 })).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
		await expect(getFavorites()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
		await expect(getFavoritesCount()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});
});
