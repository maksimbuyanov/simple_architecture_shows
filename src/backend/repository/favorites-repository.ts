import type { Show } from "../contract/entities";
import { INDEX_FAVORITES_EMAIL, STORE_FAVORITES, withStore } from "./database";

/**
 * Репозиторий персонального избранного — аналог таблицы favorites
 * в будущей серверной БД. Составной ключ: email пользователя + id шоу.
 */

export interface FavoriteRecord {
	email: string;
	id: number;
	show: Show;
	addedAt: number;
}

export async function putFavorite(email: string, show: Show): Promise<void> {
	const record: FavoriteRecord = {
		email,
		id: show.id,
		show,
		addedAt: Date.now(),
	};
	await withStore(STORE_FAVORITES, "readwrite", (store) => store.put(record));
}

export async function deleteFavorite(email: string, id: number): Promise<void> {
	await withStore(STORE_FAVORITES, "readwrite", (store) =>
		store.delete([email, id]),
	);
}

/** Свежедобавленные — первыми */
export async function getAllFavorites(
	email: string,
): Promise<FavoriteRecord[]> {
	const records = (await withStore(STORE_FAVORITES, "readonly", (store) =>
		store.index(INDEX_FAVORITES_EMAIL).getAll(IDBKeyRange.only(email)),
	)) as FavoriteRecord[];

	return records.sort((a, b) => b.addedAt - a.addedAt);
}
