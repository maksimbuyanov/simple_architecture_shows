import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

import { addFavorite } from "./add-favorite";
import { deleteFavorite } from "./delete-favorite";
import type { ToggleFavoriteResult } from "./types";

export type { FavoriteAction, ToggleFavoriteResult } from "./types";

/** Переключить избранное: выбрать ветку, шаги — отдельные tasks */
export const toggleFavorite = (id: number): Promise<ToggleFavoriteResult> =>
	favoriteStorage.ids.has(id) ? deleteFavorite(id) : addFavorite(id);
