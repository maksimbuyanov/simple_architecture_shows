import type { AnalyticsEvent } from "~/libs/backend-client/types";
import type { AnalyticsEventView } from "~/pages/analytics/users-analytics/utils/types";
import { formatActionLabel } from "~/pages/analytics/utils/formatActionLabel";
import { formatAnalyticsTime } from "~/pages/analytics/utils/formatAnalyticsTime";
import { formatEventData } from "~/pages/analytics/utils/formatEventData";
import { MAIN_ACTIONS } from "~/pages/analytics/utils/types";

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
