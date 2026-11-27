import { notifications } from "@mantine/notifications";

import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";

export const getFavoritesList = async () => {
	favoriteStorage.isLoadingShows = true;
	const list = await backendClient.getFavorites();
	favoriteStorage.isLoadingShows = false;

	if (!list.ok) {
		notifications.show({
			color: "red",
			title: "Не удалось загрузить список «Избранное»",
			message: list.error,
		});
		return;
	}
	favoriteStorage.shows = list.data;
};
