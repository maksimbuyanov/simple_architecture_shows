import { useEffect } from "react";

import { showError } from "~/libs/notifications";
import { userStorage } from "~/features/session";

import { clearFavorites } from "../tasks/clear-favorites";
import { loadFavoriteIds } from "../tasks/load-favorite-ids";

/**
 * Избранное страницы каталога. Снимок живёт только пока страница открыта:
 * при уходе со страницы и при выходе пользователя в гость он очищается,
 * поэтому 401 и смена пользователя не оставляют чужих данных.
 */
export const useFavoritesData = () => {
	const user = userStorage.useUser();

	useEffect(() => clearFavorites, []);

	useEffect(() => {
		if (!user) {
			clearFavorites();
			return;
		}

		void loadFavoriteIds().then((result) => {
			if (result.ok) {
				return;
			}

			showError(
				"Не удалось загрузить список «Избранное»",
				result.error.message,
			);
		});
	}, [user]);
};
