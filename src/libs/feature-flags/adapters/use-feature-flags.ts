import { useEffect } from "react";

import { userStorage } from "~/storages/user";

import { subscribeToFeatureFlags } from "../core/subscribe";
import { applyFeatureFlagChange } from "./apply-feature-flag-change";
import { featureFlagStorage } from "./feature-flag-storage";
import { loadFeatureFlags } from "./load-feature-flags";

/**
 * Флаги приложения: грузим при смене пользователя (гость/логин/логаут/401)
 * и подписываемся на broadcast. loadedFor защищает от повторного запроса
 * после явной загрузки в login.
 */
export const useFeatureFlags = () => {
	const user = userStorage.useUser();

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
