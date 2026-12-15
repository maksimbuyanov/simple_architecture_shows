import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Show } from "~/backend/contract/entities";
import {
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "~/backend/repository/favorites-repository";

import { login, resetSession } from "../auth-service";
import {
	addFavorite,
	deleteFavorite,
	getFavorites,
} from "../favorites-service";
import { resolveShow } from "../shows-service";

vi.mock("~/backend/repository/favorites-repository", () => ({
	deleteFavorite: vi.fn(),
	getAllFavorites: vi.fn(),
	putFavorite: vi.fn(),
}));

vi.mock("../shows-service", () => ({
	resolveShow: vi.fn(),
}));

const EMAIL = "user@example.com";

const mockedPut = vi.mocked(putFavorite);
const mockedDelete = vi.mocked(deleteFavoriteRecord);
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
	await resetSession();
	await login({ email: "  User@Example.com " });
	mockedPut.mockResolvedValue(undefined);
	mockedDelete.mockResolvedValue(undefined);
});

describe("addFavorite", () => {
	it("резолвит шоу по id и сохраняет", async () => {
		mockedResolve.mockResolvedValue(show);

		const result = await addFavorite({ id: 42 });

		expect(mockedResolve).toHaveBeenCalledWith(42);
		expect(mockedPut).toHaveBeenCalledWith(EMAIL, show);
		expect(result).toBeNull();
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
	it("удаляет по id", async () => {
		const result = await deleteFavorite({ id: 42 });

		expect(mockedDelete).toHaveBeenCalledWith(EMAIL, 42);
		expect(result).toBeNull();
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
});

describe("гость", () => {
	beforeEach(async () => {
		await resetSession();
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
	});
});
