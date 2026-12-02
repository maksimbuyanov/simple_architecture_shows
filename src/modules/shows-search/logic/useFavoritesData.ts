import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { userStorage } from "~/storages/user";

import { clearFavorites } from "../tasks/clear-favorites";
import { getAllFavorite } from "./tasks/get-all-favorite";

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
