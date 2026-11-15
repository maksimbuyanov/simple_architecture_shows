import type {
	AddFavoriteParams,
	AddFavoriteResult,
	DeleteFavoriteParams,
	DeleteFavoriteResult,
	Show,
} from "~/backend/contract/entities";
import {
	countFavorites,
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "~/backend/repository/favorites-repository";

/** Бизнес-логика избранного. Хранение — в IndexedDB через репозиторий. */

/** Идемпотентно: повторное добавление просто обновляет запись */
export async function addFavorite(
	params: AddFavoriteParams,
): Promise<AddFavoriteResult> {
	await putFavorite(params.show);
	return { favoritesCount: await countFavorites() };
}

/** Идемпотентно: удаление отсутствующей записи — не ошибка */
export async function deleteFavorite(
	params: DeleteFavoriteParams,
): Promise<DeleteFavoriteResult> {
	await deleteFavoriteRecord(params.id);
	return { favoritesCount: await countFavorites() };
}

export async function getFavorites(): Promise<Show[]> {
	const records = await getAllFavorites();
	return records.map((record) => record.show);
}

export async function getFavoritesCount(): Promise<number> {
	return countFavorites();
}
