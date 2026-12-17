import {
	FEATURE_FLAG_GROUPS,
	type FeatureFlagGroup,
	type FeatureFlagValue,
} from "~/backend/contract/entities";
import {
	FEATURE_FLAG_MESSAGE_TYPE,
	type FeatureFlagMessage,
} from "~/backend/contract/feature-flags";

export type { FeatureFlagMessage };

function isFeatureFlagGroup(value: unknown): value is FeatureFlagGroup {
	return (
		typeof value === "string" &&
		FEATURE_FLAG_GROUPS.some((group) => group === value)
	);
}

function isFeatureFlagValue(value: unknown): value is FeatureFlagValue {
	return (
		typeof value === "string" ||
		typeof value === "number" ||
		typeof value === "boolean"
	);
}

/**
 * Проверка push-сообщения backend. Это клиентская логика разбора
 * входящих сообщений, поэтому guard живёт в libs, а не в контракте backend.
 */
export function isFeatureFlagMessage(
	message: unknown,
): message is FeatureFlagMessage {
	if (typeof message !== "object" || message === null) {
		return false;
	}

	const candidate = message as Record<string, unknown>;
	return (
		candidate.type === FEATURE_FLAG_MESSAGE_TYPE &&
		typeof candidate.name === "string" &&
		isFeatureFlagValue(candidate.value) &&
		isFeatureFlagGroup(candidate.group)
	);
}
