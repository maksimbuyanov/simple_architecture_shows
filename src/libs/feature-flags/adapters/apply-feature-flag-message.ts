import { isFeatureFlagMessage } from "../core/guards";
import { applyFeatureFlagChange } from "./apply-feature-flag-change";

/**
 * Применить входящее push-сообщение backend к публичному стору флагов.
 * Возвращает true, если сообщение относится к featureFlag.
 */
export const applyFeatureFlagMessage = (message: unknown): boolean => {
	if (!isFeatureFlagMessage(message)) {
		return false;
	}

	applyFeatureFlagChange(message.name, message.value, message.group);
	return true;
};
