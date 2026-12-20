import { track } from "../libs/analytics";
import { AuthError, backendClient } from "../libs/backend-client";
import { authSessionStorage, userStorage } from "../storages/user";
import { invalidateSession } from "./invalidate-session";

/**
 * Восстановление сессии после перезагрузки: отдаём backend id сессии.
 * Успех — пользователь восстановлен; UNAUTHORIZED — забываем сессию и гость.
 * Временная ошибка (INTERNAL/недоступность SW) — сессию сохраняем, остаёмся гостем.
 */
export const restoreSession = async (): Promise<void> => {
	const sessionId = authSessionStorage.get();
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
	track("sessionRestored");
};
