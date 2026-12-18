import type { AnalyticsUserSummary } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

/** Список групп пользователей с собранной аналитикой */
export function loadAnalyticsUsers(): Promise<
	BackendResult<AnalyticsUserSummary[]>
> {
	return backendClient.listAnalyticsUsers();
}
