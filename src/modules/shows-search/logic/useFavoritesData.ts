import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { sessionCleanupRegistry } from "~/core/SessionCleanupRegistry";
import { userStorage } from "~/storages/user";

import { favoriteStorage } from "../storages/favorites";
import { getAllFavorite } from "./tasks/get-all-favorite";

/**
 * Избранное страницы каталога: регистрирует очистку на session-end
 * и грузит избранное текущего пользователя.
 */
export const useFavoritesData = () => {
	const user = userStorage.useUser();

	useEffect(() => {
		return sessionCleanupRegistry.register(() => {
			favoriteStorage.ids = new Set();
			favoriteStorage.shows = [];
		});
	}, []);

	useEffect(() => {
		if (!user) {
			return;
		}

		void getAllFavorite().then((result) => {
			if (result.ok) {
				return;
			}

			notifications.show({
				color: "red",
				title: "Не удалось загрузить список «Избранное»",
				message: result.error.message,
			});
		});
	}, [user]);
};
