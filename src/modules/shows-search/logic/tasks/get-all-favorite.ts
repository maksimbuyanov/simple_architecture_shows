import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
export type LoadFavoritesResult = { ok: true } | { ok: false; error: Error };

/** Первичная загрузка избранного — один запрос при старте приложения */
export const getAllFavorite = async (): Promise<LoadFavoritesResult> => {
	const result = await backendClient.getFavorites();

	if (!result.ok) {
		return { ok: false, error: result.error };
	}

	favoriteStorage.ids = new Set(result.data.map((show) => show.id));
	return { ok: true };
};
