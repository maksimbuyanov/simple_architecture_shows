import type { AnalyticsEvent } from "~/backend/contract/entities";
import type { MainActionStat } from "~/pages/analytics/users-analytics/utils/types";
import { formatActionLabel } from "~/pages/analytics/utils/formatActionLabel";
import { MAIN_ACTIONS } from "~/pages/analytics/utils/types";

/** Счётчики по пресету «основных действий» */
export function summarizeMainActions(
	events: AnalyticsEvent[],
): MainActionStat[] {
	return MAIN_ACTIONS.map((action) => ({
		action,
		label: formatActionLabel(action),
		count: events.filter((event) => event.action === action).length,
	}));
}
