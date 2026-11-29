import { sessionCleanupRegistry } from "../core/SessionCleanupRegistry";
import { removeStoredItem } from "../shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";

/**
 * Сессия недействительна: забываем её и чистим персональные сторы
 * через реестр очисток (например, снимок избранного).
 */
export const invalidateSession = (): void => {
	removeStoredItem(AUTH_SESSION_STORAGE_KEY);
	userStorage.user = null;
	sessionCleanupRegistry.run();
};
