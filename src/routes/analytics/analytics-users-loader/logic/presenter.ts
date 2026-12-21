import { useEffect, useRef } from "react";

import { showError } from "~/libs/notifications";
import { analyticsUsersStorage } from "~/routes/analytics/storages/analytics-users";
import { loadAnalyticsUsers } from "~/routes/analytics/tasks/load-analytics-users";

/** Один раз загружает пользователей аналитики в store страницы */
export const usePresenter = () => {
	const ready = analyticsUsersStorage.useReady();
	const startedRef = useRef(false);

	useEffect(() => {
		if (ready || startedRef.current) {
			return;
		}
		startedRef.current = true;
		analyticsUsersStorage.loading = true;
		void loadAnalyticsUsers().then((result) => {
			analyticsUsersStorage.loading = false;
			if (!result.ok) {
				showError("Не удалось загрузить аналитику", result.error.message);
			}
		});
	}, [ready]);
};
