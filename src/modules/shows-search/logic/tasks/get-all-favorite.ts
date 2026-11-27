import { notifications } from "@mantine/notifications";

import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";

/** Первичная загрузка избранного — один запрос при старте приложения */
export const getAllFavorite = async () => {
	const result = await backendClient.getFavorites();

	if (!result.ok) {
		notifications.show({
			color: "red",
			title: "Не удалось загрузить список «Избранное»",
			message: result.error,
		});
		return;
	}

	favoriteStorage.setIds(result.data.map((show) => show.id));
	favoriteStorage.count = result.data.length;
};
