import { backendClient } from "~/libs/backend-client";
import { fakeWaiter } from "~/libs/fake-waiter";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import type { ToggleFavoriteResult } from "./types";

/**
 * Добавить шоу в избранное.
 * Оптимистичный режим отмечает сразу и откатывает при ошибке;
 * иначе — ждём backend и меняем состояние только после успеха.
 */
export const addFavorite = async (
	id: number,
	optimistic: boolean,
): Promise<ToggleFavoriteResult> => {
	if (optimistic) {
		favoriteStorage.ids = new Set(favoriteStorage.ids).add(id);
		const result = await backendClient.addFavorite(id);

		if (!result.ok) {
			const ids = new Set(favoriteStorage.ids);
			ids.delete(id);
			favoriteStorage.ids = ids;
			return { ok: false, action: "add", error: result.error };
		}

		return { ok: true, action: "add" };
	}

	const result = await fakeWaiter(backendClient.addFavorite(id), 500);

	if (!result.ok) {
		return { ok: false, action: "add", error: result.error };
	}

	favoriteStorage.ids = new Set(favoriteStorage.ids).add(id);
	return { ok: true, action: "add" };
};
