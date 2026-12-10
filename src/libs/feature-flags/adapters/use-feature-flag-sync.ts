import { useEffect } from "react";

import type { User } from "~/backend/contract/entities";

import { subscribeToFeatureFlags } from "../core/subscribe";
import { applyFeatureFlagChange } from "./apply-feature-flag-change";
import { featureFlagStorage } from "./feature-flag-storage";
import { loadFeatureFlags } from "./load-feature-flags";

/**
 * Синхронизация флагов для переданного пользователя (или гостя):
 * загрузка при смене пользователя и подписка на broadcast.
 * Пользователя передаёт приложение — lib не знает про userStorage.
 */
export const useFeatureFlagSync = (user: User | null) => {
	useEffect(() => {
		const target = user?.email ?? null;
		if (featureFlagStorage.loadedFor === target) {
			return;
		}
		void loadFeatureFlags(user);
	}, [user]);

	useEffect(
		() =>
			subscribeToFeatureFlags((message) => {
				applyFeatureFlagChange(message.name, message.value, message.group);
			}),
		[],
	);
};
