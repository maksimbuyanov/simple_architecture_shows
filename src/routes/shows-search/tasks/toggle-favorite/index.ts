import { track } from "~/libs/analytics";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";

import { addFavorite } from "./add-favorite";
import { deleteFavorite } from "./delete-favorite";
import type { ToggleFavoriteResult } from "./types";

export type { FavoriteAction, ToggleFavoriteResult } from "./types";

/**
 * Переключить избранное: выбрать ветку добавления/удаления и режим
 * обновления (оптимистичный или с ожиданием backend). Шаги — отдельные tasks.
 */
export const toggleFavorite = async (
	id: number,
	optimistic: boolean,
): Promise<ToggleFavoriteResult> => {
	const result = await (favoriteStorage.ids.has(id)
		? deleteFavorite(id, optimistic)
		: addFavorite(id, optimistic));
	if (result.ok) {
		track(result.action === "add" ? "favoriteAdded" : "favoriteRemoved", {
			showId: id,
		});
	}
	return result;
};
