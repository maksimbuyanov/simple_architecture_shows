import { analyticsUsersStorage } from "~/routes/analytics/storages/analytics-users";

import { useUsersHistory } from "./useUsersHistory";

/** Список пользователей с аналитикой и история выбранного пользователя */
export const usePresenter = () => {
	const users = analyticsUsersStorage.useUsers();
	const loadingUsers = analyticsUsersStorage.useLoading();
	const history = useUsersHistory(users);

	return { loadingUsers, ...history };
};
