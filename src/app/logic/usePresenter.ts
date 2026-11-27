import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { getAllFavorite } from "~/modules/shows-search/logic/tasks/get-all-favorite";

/** Загрузки уровня приложения — вне конкретного экрана */
export const usePresenter = () => {
	useEffect(() => {
		void getAllFavorite().then((result) => {
			if (result.ok) {
				return;
			}
			notifications.show({
				color: "red",
				title: "Не удалось загрузить список «Избранное»",
				message: result.error,
			});
		});
	}, []);
};
