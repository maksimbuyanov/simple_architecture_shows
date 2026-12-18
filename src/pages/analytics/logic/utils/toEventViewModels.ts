import type { AnalyticsEvent } from "~/backend/contract/entities";

import { MAIN_ACTIONS, type AnalyticsEventView } from "../types";
import { formatActionLabel } from "./formatActionLabel";
import { formatAnalyticsTime } from "./formatAnalyticsTime";
import { formatEventData } from "./formatEventData";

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
