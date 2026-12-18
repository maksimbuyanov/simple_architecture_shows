import type { AnalyticsAction } from "~/backend/contract/entities";

export interface MainActionDashboardRow {
	action: AnalyticsAction;
	label: string;
	last24h: number;
	weeklyDailyAverage: number;
}
