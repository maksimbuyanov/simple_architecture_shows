import type { AnalyticsEvent } from "~/backend/contract/entities";
import { MAIN_ACTIONS } from "~/pages/analytics/logic/types";
import { formatActionLabel } from "~/pages/analytics/logic/utils/formatActionLabel";
import { formatAnalyticsTime } from "~/pages/analytics/logic/utils/formatAnalyticsTime";
import { formatEventData } from "~/pages/analytics/logic/utils/formatEventData";
import type { AnalyticsEventView } from "~/pages/analytics/users-analytics/types";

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
