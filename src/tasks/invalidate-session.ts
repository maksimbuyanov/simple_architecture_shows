import { removeStoredItem } from "../shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";

/**
 * Сессия недействительна: забываем её id и пользователя.
 * Снимки персональных данных принадлежат страницам и чистятся их
 * жизненным циклом (см. useFavoritesData в shows-search).
 */
export const invalidateSession = (): void => {
	removeStoredItem(AUTH_SESSION_STORAGE_KEY);
	userStorage.user = null;
};
