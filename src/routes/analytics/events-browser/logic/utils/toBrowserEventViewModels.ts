import type { AnalyticsEvent } from "~/libs/backend-client/types";
import type { AnalyticsBrowserEventView } from "~/routes/analytics/events-browser/utils/types";
import { formatActionLabel } from "~/routes/analytics/utils/formatActionLabel";
import { formatAnalyticsTime } from "~/routes/analytics/utils/formatAnalyticsTime";
import { formatEventData } from "~/routes/analytics/utils/formatEventData";
import { MAIN_ACTIONS } from "~/routes/analytics/utils/types";

export function toBrowserEventViewModels(
	events: AnalyticsEvent[],
): AnalyticsBrowserEventView[] {
	return events.map((event) => ({
		id: event.id,
		time: formatAnalyticsTime(event.occurredAt),
		label: formatActionLabel(event.action),
		isMain: MAIN_ACTIONS.includes(event.action),
		user: event.userId ?? "Аноним",
		browser: `браузер ${event.browserId.slice(0, 8)}`,
		tab: `вкладка ${event.tabId.slice(0, 8)}`,
		data: formatEventData(event.data),
	}));
}
