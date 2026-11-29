import { backendClient } from "../shared/api/backend-client";
import { AuthError } from "../shared/api/errors";
import { getStoredItem } from "../shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";
import { invalidateSession } from "./invalidate-session";

/**
 * Восстановление сессии после перезагрузки: отдаём backend id сессии.
 * Успех — пользователь восстановлен; UNAUTHORIZED — забываем сессию и гость.
 * Временная ошибка (INTERNAL/недоступность SW) — сессию сохраняем, остаёмся гостем.
 */
export const restoreSession = async (): Promise<void> => {
	const sessionId = getStoredItem(AUTH_SESSION_STORAGE_KEY);
	if (!sessionId) {
		return;
	}

	const result = await backendClient.restore({ sessionId });
	if (!result.ok) {
		if (result.error instanceof AuthError) {
			invalidateSession();
		}
		return;
	}

	userStorage.user = result.data;
};
