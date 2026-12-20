import type { AnalyticsEvent } from "~/libs/backend-client/types";
import type { AnalyticsEventView } from "~/routes/analytics/users-analytics/utils/types";
import { formatActionLabel } from "~/routes/analytics/utils/formatActionLabel";
import { formatAnalyticsTime } from "~/routes/analytics/utils/formatAnalyticsTime";
import { formatEventData } from "~/routes/analytics/utils/formatEventData";
import { MAIN_ACTIONS } from "~/routes/analytics/utils/types";

export function toEventViewModels(
	events: AnalyticsEvent[],
): AnalyticsEventView[] {
	return events.map((event) => ({
		id: event.id,
		time: formatAnalyticsTime(event.occurredAt),
		label: formatActionLabel(event.action),
		data: formatEventData(event.data),
		tab: `вкладка ${event.tabId.slice(0, 8)}, версия ${event.tabVersion}`,
		isMain: MAIN_ACTIONS.includes(event.action),
	}));
}
