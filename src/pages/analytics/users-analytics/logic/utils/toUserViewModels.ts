import type { AnalyticsUserSummary } from "~/backend/contract/entities";
import { formatAnalyticsTime } from "~/pages/analytics/logic/utils/formatAnalyticsTime";
import type { AnalyticsUserView } from "~/pages/analytics/users-analytics/types";

import { formatUserLabel } from "./formatUserLabel";

export function toUserViewModels(
	users: AnalyticsUserSummary[],
): AnalyticsUserView[] {
	return users.map((user) => ({
		groupKey: user.groupKey,
		label: formatUserLabel(user),
		eventCount: user.eventCount,
		sessionCount: user.sessionCount,
		lastActivityAt: formatAnalyticsTime(user.lastActivityAt),
	}));
}
