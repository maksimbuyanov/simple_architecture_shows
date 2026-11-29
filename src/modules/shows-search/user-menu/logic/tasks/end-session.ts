import { backendClient } from "~/shared/api/backend-client";
import { getStoredItem } from "~/shared/storage/safe-local-storage";
import { AUTH_SESSION_STORAGE_KEY } from "~/storages/user";

/** Завершить сессию на backend. Без сохранённого id делать нечего. */
export const endSession = async (): Promise<void> => {
	const sessionId = getStoredItem(AUTH_SESSION_STORAGE_KEY);
	if (!sessionId) {
		return;
	}

	await backendClient.logout({ sessionId });
};
