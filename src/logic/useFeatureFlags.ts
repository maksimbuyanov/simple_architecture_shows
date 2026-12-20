import { useFeatureFlagSync } from "../libs/feature-flags";
import { userStorage } from "../features/session";

/** Привязка синхронизации флагов к текущему пользователю приложения */
export const useFeatureFlags = () => {
	const user = userStorage.useUser();
	useFeatureFlagSync(user);
};
