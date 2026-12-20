import { useEffect } from "react";

import type { User } from "~/libs/backend-client/types";

import { featureFlagStorage } from "./feature-flag-storage";
import { loadFeatureFlags } from "./load-feature-flags";

/**
 * Загрузка флагов для переданного пользователя (или гостя) при смене
 * пользователя. Пользователя передаёт приложение — lib не знает про userStorage.
 */
export const useFeatureFlagSync = (user: User | null) => {
	useEffect(() => {
		const target = user?.email ?? null;
		if (featureFlagStorage.loadedFor === target) {
			return;
		}
		void loadFeatureFlags(user);
	}, [user]);
};
