import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";
import { fakeWaiter } from "~/shared/utils/api";

import type { ToggleFavoriteResult } from "./types";

/** Убрать шоу из избранного: оптимистично, с откатом при ошибке */
export const deleteFavorite = async (
	id: number,
): Promise<ToggleFavoriteResult> => {
	favoriteStorage.ids = new Set(
		[...favoriteStorage.ids].filter((favoriteId) => favoriteId !== id),
	);
	favoriteStorage.pendingIds = new Set(favoriteStorage.pendingIds).add(id);

	const result = await fakeWaiter(backendClient.deleteFavorite(id), 500);

	const pending = new Set(favoriteStorage.pendingIds);
	pending.delete(id);
	favoriteStorage.pendingIds = pending;

	if (!result.ok) {
		favoriteStorage.ids = new Set(favoriteStorage.ids).add(id);
		return { ok: false, action: "remove", error: result.error };
	}

	return { ok: true, action: "remove" };
};
