import { backendClient } from "~/shared/api/backend-client";
import { fakeWaiter } from "~/shared/utils/api";

import { favoriteStorage } from "../storages/favorites";

export type FavoriteAction = "add" | "remove";

export type ToggleFavoriteResult =
	| { ok: true; action: FavoriteAction }
	| { ok: false; action: FavoriteAction; error: string };

/**
 * Переключение избранного: две явные ветки — добавление и удаление.
 * Заливка и счётчик меняются сразу (оптимистично), контрол дизейблится
 * на время запроса, при ошибке — откат. Тост показывает презентер по результату.
 * Дублирование логики внутри веток намеренное.
 */
export const toggleFavorite = async (
	id: number,
): Promise<ToggleFavoriteResult> => {
	const isFavorite = favoriteStorage.ids.has(id);

	if (isFavorite) {
		favoriteStorage.deleteId(id);
		favoriteStorage.count = favoriteStorage.ids.size;
		favoriteStorage.addPending(id);

		const result = await fakeWaiter(backendClient.deleteFavorite(id), 500);

		favoriteStorage.deletePending(id);

		if (!result.ok) {
			favoriteStorage.addId(id);
			favoriteStorage.count = favoriteStorage.ids.size;
			return { ok: false, action: "remove", error: result.error };
		}

		favoriteStorage.count = result.data.favoritesCount;
		return { ok: true, action: "remove" };
	}

	favoriteStorage.addId(id);
	favoriteStorage.count = favoriteStorage.ids.size;
	favoriteStorage.addPending(id);

	const result = await fakeWaiter(backendClient.addFavorite(id), 500);

	favoriteStorage.deletePending(id);

	if (!result.ok) {
		favoriteStorage.deleteId(id);
		favoriteStorage.count = favoriteStorage.ids.size;
		return { ok: false, action: "add", error: result.error };
	}

	favoriteStorage.count = result.data.favoritesCount;
	return { ok: true, action: "add" };
};
