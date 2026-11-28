import type { Show } from "../contract/entities";
import { STORE_FAVORITES, withStore } from "./database";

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

export async function findFavorite(
	email: string,
	id: number,
): Promise<FavoriteRecord | null> {
	const record = await withStore(STORE_FAVORITES, "readonly", (store) =>
		store.get([email, id]),
	);
	return (record as FavoriteRecord | undefined) ?? null;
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
		store.getAll(),
	)) as FavoriteRecord[];

	return records
		.filter((record) => record.email === email)
		.sort((a, b) => b.addedAt - a.addedAt);
}

export async function countFavorites(email: string): Promise<number> {
	return (await getAllFavorites(email)).length;
}
