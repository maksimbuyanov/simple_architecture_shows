import { AUTH_SESSION_STORAGE_KEY } from "~/modules/auth/storages/session";
import { backendClient } from "~/shared/api/backend-client";

/** Завершить сессию на backend. Без сохранённого id делать нечего. */
export const endSession = async (): Promise<void> => {
	const sessionId = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
	if (!sessionId) {
		return;
	}

	await backendClient.logout({ sessionId });
};
