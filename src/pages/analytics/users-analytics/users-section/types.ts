import type { AnalyticsUserView } from "~/pages/analytics/users-analytics/utils/types";

export interface UsersSectionProps {
	title: string;
	users: AnalyticsUserView[];
	emptyText: string;
	onSelectUser: (groupKey: string) => void;
}
