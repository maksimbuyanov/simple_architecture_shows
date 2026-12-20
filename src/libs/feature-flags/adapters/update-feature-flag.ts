import type { FeatureFlag } from "~/libs/backend-client/types";

import { featureFlagStorage } from "./feature-flag-storage";

/**
 * Частичное обновление публичного стора: меняет только переданный флаг,
 * остальные записи сохраняет. `loadedFor` не трогает — за него отвечают
 * полная загрузка и проверка аудитории в applyFeatureFlagChange.
 */
export const updateFeatureFlag = (flag: FeatureFlag): void => {
	const flags = new Map(featureFlagStorage.flags);
	flags.set(flag.name, flag);
	featureFlagStorage.flags = flags;
};
