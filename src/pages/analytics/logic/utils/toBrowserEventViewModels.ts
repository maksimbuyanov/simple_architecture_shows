import type { AnalyticsEvent } from "~/backend/contract/entities";

import { MAIN_ACTIONS, type AnalyticsBrowserEventView } from "../types";
import { formatActionLabel } from "./formatActionLabel";
import { formatAnalyticsTime } from "./formatAnalyticsTime";
import { formatEventData } from "./formatEventData";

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
