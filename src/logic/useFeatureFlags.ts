import { useFeatureFlagSync } from "../libs/feature-flags";
import { userStorage } from "../storages/user";

/** Привязка синхронизации флагов к текущему пользователю приложения */
export const useFeatureFlags = () => {
	const user = userStorage.useUser();
	useFeatureFlagSync(user);
};
