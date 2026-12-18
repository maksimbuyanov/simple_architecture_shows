import { IS_ADMIN_FLAG } from "../backend/contract/feature-flags";
import { featureFlagStorage } from "../libs/feature-flags";
import { userStorage } from "../storages/user";

/**
 * Backend-администратор: вычисляемый read-only флаг `admin.isAdmin`
 * (backend отдаёт его только email-админу) и наличие пользователя.
 */
export const useIsAdmin = (): boolean => {
	const user = userStorage.useUser();
	const isAdmin = featureFlagStorage.useFlagValue(IS_ADMIN_FLAG);
	return Boolean(user) && isAdmin === true;
};
