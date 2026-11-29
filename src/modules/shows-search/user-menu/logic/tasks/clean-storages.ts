import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { removeStoredItem } from "~/shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/storages/user";

/**
 * Очистить клиентские данные пользователя:
 * id сессии, зеркало пользователя и кеш избранного.
 * Персональные данные на backend при этом сохраняются.
 *
 * Выход — сквозной сценарий, поэтому здесь осознанно импортируется
 * favoriteStorage. Кросс-фичевый путь 401 чистит избранное через
 * sessionCleanupRegistry, не создавая импорта стора из src/tasks.
 */
export const cleanStorages = (): void => {
	removeStoredItem(AUTH_SESSION_STORAGE_KEY);
	userStorage.user = null;
	favoriteStorage.ids = new Set();
	favoriteStorage.shows = [];
};
