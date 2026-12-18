import type { AnalyticsActionSummary } from "~/backend/contract/entities";
import type { MainActionDashboardRow } from "~/pages/analytics/analytics-dashboard/types";
import { MAIN_ACTIONS } from "~/pages/analytics/logic/types";
import { formatActionLabel } from "~/pages/analytics/logic/utils/formatActionLabel";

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
