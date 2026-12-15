import { IS_ADMIN_FLAG } from "../backend/contract/feature-flags";
import { featureFlagStorage } from "../libs/feature-flags";
import { userStorage } from "../storages/user";

/**
 * Доступ к странице флагов: вычисляемый read-only флаг `admin.isAdmin`
 * (backend отдаёт его только email-админу). Флаг editFlags на клиент
 * не приходит и из UI не переключается.
 */
export const useCanEditFlags = (): boolean => {
	const user = userStorage.useUser();
	const isAdmin = featureFlagStorage.useFlagValue(IS_ADMIN_FLAG);
	return Boolean(user) && isAdmin === true;
};
