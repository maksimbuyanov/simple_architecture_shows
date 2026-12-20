import { backendClient } from "~/libs/backend-client";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
export type LoadFavoritesListResult =
	| { ok: true }
	| { ok: false; error: Error };

/** Загружает список избранного и обновляет снимок для drawer */
export const loadFavoritesList = async (): Promise<LoadFavoritesListResult> => {
	const list = await backendClient.getFavorites();

	if (!list.ok) {
		return { ok: false, error: list.error };
	}

	favoriteStorage.shows = list.data;
	return { ok: true };
};
