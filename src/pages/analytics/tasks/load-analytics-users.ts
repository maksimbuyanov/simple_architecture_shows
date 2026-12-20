import { backendClient } from "~/libs/backend-client";
import type {
	AnalyticsUserSummary,
	BackendResult,
} from "~/libs/backend-client/types";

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
