import type { AnalyticsUserSummary } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

import { analyticsUsersStorage } from "../storages/analytics-users";

/** Загружает пользователей аналитики и кладёт их в общий store страницы */
export async function loadAnalyticsUsers(): Promise<
	BackendResult<AnalyticsUserSummary[]>
> {
	const result = await backendClient.listAnalyticsUsers();
	if (!result.ok) {
		return result;
	}
	analyticsUsersStorage.users = result.data;
	analyticsUsersStorage.ready = true;
	return result;
}
