import type {
	FeatureFlagGroup,
	FeatureFlagValue,
} from "~/backend/contract/entities";

import { featureFlagStorage } from "./feature-flag-storage";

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

	const current = featureFlagStorage.flags.get(name);
	if (!current) {
		return;
	}

	featureFlagStorage.flags = new Map(featureFlagStorage.flags).set(name, {
		...current,
		value,
	});
};
