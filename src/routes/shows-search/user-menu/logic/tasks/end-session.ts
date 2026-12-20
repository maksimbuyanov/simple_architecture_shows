import { backendClient } from "~/libs/backend-client";
import { authSessionStorage } from "~/features/session";

/** Завершить сессию на backend. Без сохранённого id делать нечего. */
export const endSession = async (): Promise<void> => {
	const sessionId = authSessionStorage.get();
	if (!sessionId) {
		return;
	}

	await backendClient.logout({ sessionId });
};
