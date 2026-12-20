import { useState } from "react";

import { track } from "~/libs/analytics";
import { showError } from "~/libs/notifications";
import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { userStorage } from "~/features/session";

import { loadFavoritesList } from "./tasks/load-favorites-list";

export const usePresenter = () => {
	const user = userStorage.useUser();
	const canManageFavorites = Boolean(user);
	const [opened, setOpened] = useState(false);
	const [loading, setLoading] = useState(false);
	const favoriteIds = favoriteStorage.useIds();

	return {
		canManageFavorites,
		label: canManageFavorites ? `Избранное · ${favoriteIds.size}` : "Избранное",
		opened,
		loading,
		onOpen: () => {
			if (!canManageFavorites) {
				return;
			}
			track("favoritesOpened");
			setOpened(true);
			setLoading(true);
			void loadFavoritesList()
				.then((result) => {
					if (result.ok) {
						return;
					}
					showError(
						"Не удалось загрузить список «Избранное»",
						result.error.message,
					);
				})
				.finally(() => setLoading(false));
		},
		onClose: () => setOpened(false),
	};
};
