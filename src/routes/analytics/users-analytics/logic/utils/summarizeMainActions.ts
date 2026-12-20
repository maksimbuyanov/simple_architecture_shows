import type { AnalyticsEvent } from "~/libs/backend-client/types";
import type { MainActionStat } from "~/routes/analytics/users-analytics/utils/types";
import { formatActionLabel } from "~/routes/analytics/utils/formatActionLabel";
import { MAIN_ACTIONS } from "~/routes/analytics/utils/types";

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
