import {
	FEATURE_FLAG_MESSAGE_TYPE,
	type FeatureFlagMessage,
} from "~/backend/contract/feature-flags";

export type { FeatureFlagMessage };

/**
 * Проверка push-сообщения Service Worker. Это клиентская логика разбора
 * входящих сообщений, поэтому guard живёт в libs, а не в контракте backend.
 */
export function isFeatureFlagMessage(
	message: unknown,
): message is FeatureFlagMessage {
	return (
		typeof message === "object" &&
		message !== null &&
		(message as { type?: unknown }).type === FEATURE_FLAG_MESSAGE_TYPE
	);
}
