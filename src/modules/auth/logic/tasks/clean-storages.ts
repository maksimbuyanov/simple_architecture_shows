import {
	AUTH_SESSION_STORAGE_KEY,
	authStorage,
} from "~/modules/auth/storages/session";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

/**
 * Очистить клиентские данные пользователя:
 * id сессии, зеркало пользователя и кеш избранного.
 * Персональные данные на backend при этом сохраняются.
 *
 * Выход — сквозной сценарий, поэтому auth здесь осознанно знает про
 * favoriteStorage. Если пользовательских сторов станет больше, это место
 * стоит превратить в общий порт очистки данных сессии.
 */
export const cleanStorages = (): void => {
	localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
	authStorage.user = null;
	favoriteStorage.ids = new Set();
	favoriteStorage.pendingIds = new Set();
	favoriteStorage.shows = [];
};
