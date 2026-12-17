import { backendClient } from "~/libs/backend-client";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";
import { clearFavorites } from "~/pages/shows-search/tasks/clear-favorites";

export type LoadFavoriteIdsResult = { ok: true } | { ok: false; error: Error };

/**
 * Первичная загрузка избранного: сбрасывает снимок предыдущего пользователя
 * и грузит id избранного текущего.
 */
export const loadFavoriteIds = async (): Promise<LoadFavoriteIdsResult> => {
	clearFavorites();

	const result = await backendClient.getFavorites();

	if (!result.ok) {
		return { ok: false, error: result.error };
	}

	favoriteStorage.ids = new Set(result.data.map((show) => show.id));
	return { ok: true };
};
