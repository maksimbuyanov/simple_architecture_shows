import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";

export type LoadFavoritesResult = { ok: true } | { ok: false; error: string };

/** Первичная загрузка избранного — один запрос при старте приложения */
export const getAllFavorite = async (): Promise<LoadFavoritesResult> => {
	const result = await backendClient.getFavorites();

	if (!result.ok) {
		return { ok: false, error: result.error };
	}

	favoriteStorage.setIds(result.data.map((show) => show.id));
	favoriteStorage.count = result.data.length;
	return { ok: true };
};
