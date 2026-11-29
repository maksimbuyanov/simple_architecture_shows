import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";

/**
 * Сессия недействительна: забываем только её.
 * Избранное остаётся в памяти до следующего входа, но гостевой UI его не показывает.
 */
export const invalidateSession = (): void => {
	localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
	userStorage.user = null;
};
