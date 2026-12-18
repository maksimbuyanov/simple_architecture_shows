import type { AnalyticsEvent } from "~/backend/contract/entities";
import type { AnalyticsBrowserEventView } from "~/pages/analytics/events-browser/types";
import { MAIN_ACTIONS } from "~/pages/analytics/logic/types";
import { formatActionLabel } from "~/pages/analytics/logic/utils/formatActionLabel";
import { formatAnalyticsTime } from "~/pages/analytics/logic/utils/formatAnalyticsTime";
import { formatEventData } from "~/pages/analytics/logic/utils/formatEventData";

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
