import { notifications } from "@mantine/notifications";
import { useState } from "react";

import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { userStorage } from "~/storages/user";

import { getFavoritesList } from "./tasks/get-favorites-list";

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
			setOpened(true);
			setLoading(true);
			void getFavoritesList()
				.then((result) => {
					if (result.ok) {
						return;
					}
					notifications.show({
						color: "red",
						title: "Не удалось загрузить список «Избранное»",
						message: result.error.message,
					});
				})
				.finally(() => setLoading(false));
		},
		onClose: () => setOpened(false),
	};
};
