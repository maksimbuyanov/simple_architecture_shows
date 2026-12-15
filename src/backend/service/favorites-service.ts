import type {
	AddFavoriteParams,
	DeleteFavoriteParams,
	Show,
} from "../contract/entities";
import { BackendError } from "../contract/errors";
import {
	deleteFavorite as deleteFavoriteRecord,
	getAllFavorites,
	putFavorite,
} from "../repository/favorites-repository";
import { getCurrentUser } from "./auth-service";
import { resolveShow } from "./shows-service";

/**
 * Бизнес-логика персонального избранного.
 * Без авторизации операции запрещены на уровне backend, а не только UI.
 */

async function requireEmail(): Promise<string> {
	const user = await getCurrentUser();
	if (!user) {
		throw new BackendError("UNAUTHORIZED", "Требуется авторизация");
	}
	return user.email;
}

/**
 * Идемпотентно: повторное добавление просто обновляет запись.
 * Данные шоу берём из собственного кеша — клиент присылает только id.
 */
export async function addFavorite(params: AddFavoriteParams): Promise<null> {
	const email = await requireEmail();
	const show = await resolveShow(params.id);
	if (!show) {
		throw new Error(
			`Не удалось получить шоу ${params.id}: ни в кеше, ни в TMDB`,
		);
	}
	await putFavorite(email, show);
	return null;
}

/** Идемпотентно: удаление отсутствующей записи — не ошибка */
export async function deleteFavorite(
	params: DeleteFavoriteParams,
): Promise<null> {
	const email = await requireEmail();
	await deleteFavoriteRecord(email, params.id);
	return null;
}

export async function getFavorites(): Promise<Show[]> {
	const email = await requireEmail();
	const records = await getAllFavorites(email);
	return records.map((record) => record.show);
}
