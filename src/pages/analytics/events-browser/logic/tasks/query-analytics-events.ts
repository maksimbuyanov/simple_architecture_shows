import { backendClient } from "~/libs/backend-client";
import type {
	AnalyticsEvent,
	QueryAnalyticsEventsParams,
	BackendResult,
} from "~/libs/backend-client/types";

/** Общий список событий по фильтрам */
export function queryAnalyticsEvents(
	params: QueryAnalyticsEventsParams,
): Promise<BackendResult<AnalyticsEvent[]>> {
	return backendClient.queryAnalyticsEvents(params);
}
