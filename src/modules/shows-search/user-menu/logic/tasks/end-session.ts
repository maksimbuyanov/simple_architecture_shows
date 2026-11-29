import { backendClient } from "~/shared/api/backend-client";
import { AUTH_SESSION_STORAGE_KEY } from "~/storages/user";

/** Завершить сессию на backend. Без сохранённого id делать нечего. */
export const endSession = async (): Promise<void> => {
	const sessionId = localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
	if (!sessionId) {
		return;
	}

	await backendClient.logout({ sessionId });
};
