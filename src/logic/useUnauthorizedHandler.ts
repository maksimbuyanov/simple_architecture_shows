import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { setUnauthorizedHandler } from "../shared/api/backend-client";
import { userStorage } from "../storages/user";
import { invalidateSession } from "../tasks/invalidate-session";

/** Единый обработчик 401 для всех запросов приложения */
export const useUnauthorizedHandler = () => {
	useEffect(() => {
		setUnauthorizedHandler(() => {
			if (!userStorage.user) {
				return;
			}
			invalidateSession();
			notifications.show({
				color: "red",
				title: "Сессия истекла",
				message: "Войдите снова",
			});
		});
		return () => setUnauthorizedHandler(null);
	}, []);
};
