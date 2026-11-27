import { notifications } from "@mantine/notifications";

import { backendClient } from "~/shared/api/backend-client";
import { fakeWaiter } from "~/shared/utils/api";

import { favoriteStorage } from "../storages/favorites";

/**
 * Переключение избранного: две явные ветки — добавление и удаление.
 * Заливка и счётчик меняются сразу (оптимистично), контрол дизейблится
 * на время запроса, при ошибке — откат и красный тост.
 * Дублирование логики внутри веток намеренное.
 */
export const toggleFavorite = async (id: number) => {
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
			notifications.show({
				color: "red",
				title: "Не удалось удалить из «Избранного»",
				message: result.error,
			});
			return;
		}

		favoriteStorage.count = result.data.favoritesCount;
		notifications.show({
			title: "Удалено из избранного",
			message: "",
		});
		return;
	} else {
		favoriteStorage.addId(id);
		favoriteStorage.count = favoriteStorage.ids.size;
		favoriteStorage.addPending(id);

		const result = await fakeWaiter(backendClient.addFavorite(id), 500);

		favoriteStorage.deletePending(id);

		if (!result.ok) {
			favoriteStorage.deleteId(id);
			favoriteStorage.count = favoriteStorage.ids.size;
			notifications.show({
				color: "red",
				title: "Не удалось добавить в «Избранное»",
				message: result.error,
			});
			return;
		}

		favoriteStorage.count = result.data.favoritesCount;
		notifications.show({
			title: "Добавлено в избранное",
			message: "",
		});
	}
};
