import type { AnalyticsAction } from "~/libs/backend-client/types";

export interface MainActionDashboardRow {
	action: AnalyticsAction;
	label: string;
	last24h: number;
	weeklyDailyAverage: number;
}
