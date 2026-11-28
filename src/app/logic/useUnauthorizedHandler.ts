import { notifications } from "@mantine/notifications";
import { useEffect } from "react";

import { invalidateSession } from "~/modules/auth/logic/tasks/invalidate-session";
import { authStorage } from "~/modules/auth/storages/session";
import { setUnauthorizedHandler } from "~/shared/api/backend-client";

/** Единый обработчик 401 для всех запросов приложения */
export const useUnauthorizedHandler = () => {
	useEffect(() => {
		setUnauthorizedHandler(() => {
			if (!authStorage.user) {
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
