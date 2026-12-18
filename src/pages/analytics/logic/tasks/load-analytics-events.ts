import type { AnalyticsEvent } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

/** История действий одной группы пользователей */
export function loadAnalyticsEvents(
	groupKey: string,
): Promise<BackendResult<AnalyticsEvent[]>> {
	return backendClient.listAnalyticsEvents({ groupKey });
}
