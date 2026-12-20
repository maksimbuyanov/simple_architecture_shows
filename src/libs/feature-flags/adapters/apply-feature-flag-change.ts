import type {
	FeatureFlagGroup,
	FeatureFlagValue,
} from "~/libs/backend-client/types";

import { featureFlagStorage } from "./feature-flag-storage";
import { updateFeatureFlag } from "./update-feature-flag";

/**
 * Применить push-событие backend к публичному стору.
 * Аудитория берётся из loadedFor: null — гость, email — авторизованный,
 * undefined — флаги ещё не загружены, событие игнорируем.
 */
export const applyFeatureFlagChange = (
	name: string,
	value: FeatureFlagValue,
	group: FeatureFlagGroup,
): void => {
	const loadedFor = featureFlagStorage.loadedFor;
	if (loadedFor === undefined) {
		return;
	}

	const currentGroup: FeatureFlagGroup =
		loadedFor === null ? "guest" : "authenticated";
	if (group !== currentGroup) {
		return;
	}

	if (!featureFlagStorage.flags.has(name)) {
		return;
	}

	updateFeatureFlag({ name, value });
};
