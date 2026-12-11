import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { addFavorite } from "./add-favorite";
import { deleteFavorite } from "./delete-favorite";
import type { ToggleFavoriteResult } from "./types";

export type { FavoriteAction, ToggleFavoriteResult } from "./types";

/**
 * Переключить избранное: выбрать ветку добавления/удаления и режим
 * обновления (оптимистичный или с ожиданием backend). Шаги — отдельные tasks.
 */
export const toggleFavorite = (
	id: number,
	optimistic: boolean,
): Promise<ToggleFavoriteResult> =>
	favoriteStorage.ids.has(id)
		? deleteFavorite(id, optimistic)
		: addFavorite(id, optimistic);
