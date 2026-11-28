import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
import { fakeWaiter } from "~/shared/utils/api";

import type { ToggleFavoriteResult } from "./types";

/** Добавить шоу в избранное: оптимистично, с откатом при ошибке */
export const addFavorite = async (
	id: number,
): Promise<ToggleFavoriteResult> => {
	favoriteStorage.ids = new Set(favoriteStorage.ids).add(id);
	favoriteStorage.pendingIds = new Set(favoriteStorage.pendingIds).add(id);

	const result = await fakeWaiter(backendClient.addFavorite(id), 500);

	const pending = new Set(favoriteStorage.pendingIds);
	pending.delete(id);
	favoriteStorage.pendingIds = pending;

	if (!result.ok) {
		const ids = new Set(favoriteStorage.ids);
		ids.delete(id);
		favoriteStorage.ids = ids;
		return { ok: false, action: "add", error: result.error };
	}

	return { ok: true, action: "add" };
};
