import type {
	FeatureFlagGroup,
	FeatureFlagValue,
} from "~/backend/contract/entities";
import { userStorage } from "~/storages/user";

import { featureFlagStorage } from "./feature-flag-storage";

/**
 * Применить push-событие backend к публичному стору.
 * Событие адресовано конкретной аудитории: чужие группы игнорируем.
 */
export const applyFeatureFlagChange = (
	name: string,
	value: FeatureFlagValue,
	group: FeatureFlagGroup,
): void => {
	const currentGroup: FeatureFlagGroup = userStorage.user
		? "authenticated"
		: "guest";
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
