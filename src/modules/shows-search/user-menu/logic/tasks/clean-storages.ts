import { clearFavorites } from "~/modules/shows-search/tasks/clear-favorites";
import { removeStoredItem } from "~/shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "~/storages/user";

/**
 * Очистить клиентские данные пользователя:
 * id сессии, зеркало пользователя и снимок избранного.
 * Персональные данные на backend при этом сохраняются.
 *
 * Выход — сквозной сценарий: страница каталога остаётся открытой,
 * поэтому её снимок избранного чистится здесь сразу, не дожидаясь
 * размонтирования страницы.
 */
export const cleanStorages = (): void => {
	removeStoredItem(AUTH_SESSION_STORAGE_KEY);
	userStorage.user = null;
	clearFavorites();
};
