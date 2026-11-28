import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
import type { ApiError } from "~/shared/api/errors";

export type GetFavoritesListResult =
	| { ok: true }
	| { ok: false; error: ApiError };

/** Загружает список избранного и обновляет снимок для drawer */
export const getFavoritesList = async (): Promise<GetFavoritesListResult> => {
	const list = await backendClient.getFavorites();

	if (!list.ok) {
		return { ok: false, error: list.error };
	}

	favoriteStorage.shows = list.data;
	return { ok: true };
};
