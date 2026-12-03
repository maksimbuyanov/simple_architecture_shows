import { useEffect } from "react";

import { setUnauthorizedHandler } from "../libs/backend-client";
import { showError } from "../libs/notifications";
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
			showError("Сессия истекла", "Войдите снова");
		});
		return () => setUnauthorizedHandler(null);
	}, []);
};
