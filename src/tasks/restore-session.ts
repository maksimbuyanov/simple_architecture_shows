import { backendClient } from "../shared/api/backend-client";
import { AUTH_SESSION_STORAGE_KEY, userStorage } from "../storages/user";
import { invalidateSession } from "./invalidate-session";

/**
 * Восстановление сессии после перезагрузки: отдаём backend id сессии.
 * Успех — пользователь восстановлен; отказ — забываем сессию и работаем гостем.
 */
export const restoreSession = async (): Promise<void> => {
	const sessionId = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
	if (!sessionId) {
		return;
	}

	const result = await backendClient.restore({ sessionId });
	if (!result.ok) {
		invalidateSession();
		return;
	}

	userStorage.user = result.data;
};
