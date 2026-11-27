import type {
	AddFavoriteParams,
	AddFavoriteResult,
	DeleteFavoriteParams,
	DeleteFavoriteResult,
	Show,
} from "../contract/entities";
import {
	countFavorites,
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "../repository/favorites-repository";
import { resolveShow } from "./shows-service";

/** Бизнес-логика избранного. Хранение — в IndexedDB через репозиторий. */

/**
 * Идемпотентно: повторное добавление просто обновляет запись.
 * Данные шоу берём из собственного кеша — клиент присылает только id.
 */
export async function addFavorite(
	params: AddFavoriteParams,
): Promise<AddFavoriteResult> {
	const show = await resolveShow(params.id);
	if (!show) {
		throw new Error(
			`Не удалось получить шоу ${params.id}: ни в кеше, ни в TVmaze`,
		);
	}
	await putFavorite(show);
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
