import { useEffect, useState } from "react";

import type { AnalyticsUserSummary } from "~/backend/contract/entities";
import { showError } from "~/libs/notifications";

import { loadAnalyticsUsers } from "./tasks/load-analytics-users";

/** Загружает список пользователей, когда страница доступна администратору */
export const useAnalyticsUsers = (canView: boolean) => {
	const [users, setUsers] = useState<AnalyticsUserSummary[]>([]);
	const [loadingUsers, setLoadingUsers] = useState(false);

	useEffect(() => {
		if (!canView) {
			setUsers([]);
			return;
		}
		let cancelled = false;
		setLoadingUsers(true);
		void loadAnalyticsUsers()
			.then((result) => {
				if (cancelled) {
					return;
				}
				if (!result.ok) {
					showError("Не удалось загрузить аналитику", result.error.message);
					return;
				}
				setUsers(result.data);
			})
			.finally(() => {
				if (!cancelled) {
					setLoadingUsers(false);
				}
			});
		return () => {
			cancelled = true;
		};
	}, [canView]);

	return { users, loadingUsers };
};
