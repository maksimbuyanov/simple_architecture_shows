import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { userStorage } from "~/storages/user";

import { getAllFavorite } from "./tasks/get-all-favorite";

/** Избранное страницы каталога: грузим только при наличии пользователя */
export const useFavoritesData = () => {
	const user = userStorage.useUser();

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
