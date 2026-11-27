import { notifications } from "@mantine/notifications";

import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { backendClient } from "~/shared/api/backend-client";

/** Загружает список избранного. Возвращает true, если список получен. */
export const getFavoritesList = async (): Promise<boolean> => {
	const list = await backendClient.getFavorites();

	if (!list.ok) {
		notifications.show({
			color: "red",
			title: "Не удалось загрузить список «Избранное»",
			message: list.error,
		});
		return false;
	}
	favoriteStorage.shows = list.data;
	return true;
};
