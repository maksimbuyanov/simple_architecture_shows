import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { restoreSession } from "~/modules/auth/logic/tasks/restore-session";
import { authStorage } from "~/modules/auth/storages/session";
import { getAllFavorite } from "~/modules/shows-search/logic/tasks/get-all-favorite";

/** Данные уровня приложения: восстановление сессии и загрузка избранного */
export const useAppData = () => {
	const user = authStorage.useUser();

	useEffect(() => {
		void restoreSession();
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
