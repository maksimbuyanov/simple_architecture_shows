import type { AnalyticsActionSummary } from "~/libs/backend-client/types";
import type { MainActionDashboardRow } from "~/routes/analytics/analytics-dashboard/types";
import { formatActionLabel } from "~/routes/analytics/utils/formatActionLabel";
import { MAIN_ACTIONS } from "~/routes/analytics/utils/types";

/** Строки дашборда по пресету основных действий */
export function toDashboardRows(
	summaries: AnalyticsActionSummary[],
): MainActionDashboardRow[] {
	return MAIN_ACTIONS.map((action) => {
		const summary = summaries.find((item) => item.action === action);
		return {
			action,
			label: formatActionLabel(action),
			last24h: summary?.last24h ?? 0,
			weeklyDailyAverage: summary?.weeklyDailyAverage ?? 0,
		};
	});
}
