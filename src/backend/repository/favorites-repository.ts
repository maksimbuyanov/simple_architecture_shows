import type { Show } from "~/backend/contract/entities";
import { STORE_FAVORITES, withStore } from "./database";

/**
 * Репозиторий избранного — аналог таблицы favorites в будущей серверной БД.
 * Первичный ключ — id шоу.
 */

export interface FavoriteRecord {
	id: number;
	show: Show;
	addedAt: number;
}

export async function findFavorite(id: number): Promise<FavoriteRecord | null> {
	const record = await withStore(STORE_FAVORITES, "readonly", (store) =>
		store.get(id),
	);
	return (record as FavoriteRecord | undefined) ?? null;
}

export async function putFavorite(show: Show): Promise<void> {
	const record: FavoriteRecord = {
		id: show.id,
		show,
		addedAt: Date.now(),
	};
	await withStore(STORE_FAVORITES, "readwrite", (store) => store.put(record));
}

export async function deleteFavorite(id: number): Promise<void> {
	await withStore(STORE_FAVORITES, "readwrite", (store) => store.delete(id));
}

/** Свежедобавленные — первыми */
export async function getAllFavorites(): Promise<FavoriteRecord[]> {
	const records = await withStore(STORE_FAVORITES, "readonly", (store) =>
		store.getAll(),
	);
	return (records as FavoriteRecord[]).sort((a, b) => b.addedAt - a.addedAt);
}

export async function countFavorites(): Promise<number> {
	return withStore(STORE_FAVORITES, "readonly", (store) => store.count());
}
