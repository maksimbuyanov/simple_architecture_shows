import { authSessionStorage, userStorage } from "../storages/user";

/**
 * Сессия недействительна: забываем её id и пользователя.
 * Снимки персональных данных принадлежат страницам и чистятся их
 * жизненным циклом (см. useFavoritesData в shows-search).
 */
export const invalidateSession = (): void => {
	authSessionStorage.remove();
	userStorage.user = null;
};
