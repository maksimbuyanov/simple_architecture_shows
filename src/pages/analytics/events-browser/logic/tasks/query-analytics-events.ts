import type {
	AnalyticsEvent,
	QueryAnalyticsEventsParams,
} from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

/** Общий список событий по фильтрам */
export function queryAnalyticsEvents(
	params: QueryAnalyticsEventsParams,
): Promise<BackendResult<AnalyticsEvent[]>> {
	return backendClient.queryAnalyticsEvents(params);
}
