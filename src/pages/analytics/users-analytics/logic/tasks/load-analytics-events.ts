import { backendClient } from "~/libs/backend-client";
import type {
	AnalyticsEvent,
	BackendResult,
} from "~/libs/backend-client/types";

/** История действий одной группы пользователей */
export function loadAnalyticsEvents(
	groupKey: string,
): Promise<BackendResult<AnalyticsEvent[]>> {
	return backendClient.listAnalyticsEvents({ groupKey });
}
