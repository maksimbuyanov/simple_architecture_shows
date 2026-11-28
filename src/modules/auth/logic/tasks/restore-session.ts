import {
	AUTH_SESSION_STORAGE_KEY,
	authStorage,
} from "~/modules/auth/storages/session";
import { backendClient } from "~/shared/api/backend-client";

import { cleanStorages } from "./clean-storages";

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
		cleanStorages();
		return;
	}

	authStorage.user = result.data;
};
