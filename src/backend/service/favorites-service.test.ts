import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Show } from "~/backend/contract/entities";
import {
	countFavorites,
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "~/backend/repository/favorites-repository";
import { addFavorite, deleteFavorite, getFavorites } from "./favorites-service";

vi.mock("~/backend/repository/favorites-repository", () => ({
	countFavorites: vi.fn(),
	deleteFavorite: vi.fn(),
	getAllFavorites: vi.fn(),
	putFavorite: vi.fn(),
}));

const mockedPut = vi.mocked(putFavorite);
const mockedDelete = vi.mocked(deleteFavoriteRecord);
const mockedCount = vi.mocked(countFavorites);
const mockedGetAll = vi.mocked(getAllFavorites);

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

beforeEach(() => {
	vi.clearAllMocks();
	mockedPut.mockResolvedValue(undefined);
	mockedDelete.mockResolvedValue(undefined);
});

describe("addFavorite", () => {
	it("сохраняет шоу и возвращает актуальный счётчик", async () => {
		mockedCount.mockResolvedValue(3);

		const result = await addFavorite({ show });

		expect(mockedPut).toHaveBeenCalledWith(show);
		expect(result).toEqual({ favoritesCount: 3 });
	});
});

describe("deleteFavorite", () => {
	it("удаляет по id и возвращает актуальный счётчик", async () => {
		mockedCount.mockResolvedValue(2);

		const result = await deleteFavorite({ id: 42 });

		expect(mockedDelete).toHaveBeenCalledWith(42);
		expect(result).toEqual({ favoritesCount: 2 });
	});
});

describe("getFavorites", () => {
	it("возвращает шоу из записей репозитория", async () => {
		mockedGetAll.mockResolvedValue([
			{ id: 42, show, addedAt: 1000 },
			{ id: 7, show: { ...show, id: 7 }, addedAt: 900 },
		]);

		const result = await getFavorites();

		expect(result.map((item) => item.id)).toEqual([42, 7]);
	});
});
