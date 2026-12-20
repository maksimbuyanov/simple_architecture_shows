import type {
	AnalyticsAction,
	QueryAnalyticsEventsParams,
} from "~/libs/backend-client/types";
import type { EventsFilterState } from "~/routes/analytics/events-browser/utils/types";
import { parseDateTimeLocal } from "~/routes/analytics/utils/parseDateTimeLocal";

/** Превращает состояние фильтров в параметры backend-запроса событий */
export function buildEventsQuery(
	filters: EventsFilterState,
): QueryAnalyticsEventsParams {
	const from = parseDateTimeLocal(filters.fromTime);
	const to = parseDateTimeLocal(filters.toTime);
	return {
		order: filters.order,
		...(filters.action ? { action: filters.action as AnalyticsAction } : {}),
		...(filters.userId ? { userId: filters.userId } : {}),
		...(filters.browserId.trim()
			? { browserId: filters.browserId.trim() }
			: {}),
		...(filters.tabId.trim() ? { tabId: filters.tabId.trim() } : {}),
		...(from !== null ? { from } : {}),
		...(to !== null ? { to: to + 59_999 } : {}),
	};
}
