import { backendClient } from "~/libs/backend-client";
import type { User } from "~/libs/backend-client/types";

import { featureFlagStorage } from "./feature-flag-storage";

/**
 * Полная загрузка публичных флагов для конкретного пользователя (или гостя).
 * Снимок заменяется целиком: значения флагов зависят от аудитории.
 * Точечные обновления приходят через applyFeatureFlagMessage → applyFeatureFlagChange → updateFeatureFlag.
 * loadedFor запоминает, для кого загружено, чтобы не делать повторный
 * запрос после явной загрузки в login.
 */
export const loadFeatureFlags = async (user: User | null): Promise<void> => {
	const result = await backendClient.getFlags();
	if (!result.ok) {
		return;
	}

	featureFlagStorage.flags = new Map(
		result.data.map((flag) => [flag.name, flag]),
	);
	featureFlagStorage.loadedFor = user?.email ?? null;
};
