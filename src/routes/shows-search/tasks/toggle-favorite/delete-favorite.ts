import { backendClient } from "~/libs/backend-client";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { fakeWaiter } from "~/utils/fakeWaiter";

import type { ToggleFavoriteResult } from "./types";

/**
 * Убрать шоу из избранного.
 * Оптимистичный режим снимает отметку сразу и откатывает при ошибке;
 * иначе — ждём backend и меняем состояние только после успеха.
 */
export const deleteFavorite = async (
	id: number,
	optimistic: boolean,
): Promise<ToggleFavoriteResult> => {
	if (optimistic) {
		favoriteStorage.ids = new Set(
			[...favoriteStorage.ids].filter((favoriteId) => favoriteId !== id),
		);
		const result = await backendClient.deleteFavorite(id);

		if (!result.ok) {
			favoriteStorage.ids = new Set(favoriteStorage.ids).add(id);
			return { ok: false, action: "remove", error: result.error };
		}

		return { ok: true, action: "remove" };
	}

	const result = await fakeWaiter(backendClient.deleteFavorite(id), 500);

	if (!result.ok) {
		return { ok: false, action: "remove", error: result.error };
	}

	favoriteStorage.ids = new Set(
		[...favoriteStorage.ids].filter((favoriteId) => favoriteId !== id),
	);
	return { ok: true, action: "remove" };
};
