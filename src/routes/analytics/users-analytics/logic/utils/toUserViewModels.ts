import type { AnalyticsUserSummary } from "~/libs/backend-client/types";
import type { AnalyticsUserView } from "~/routes/analytics/users-analytics/utils/types";
import { formatAnalyticsTime } from "~/routes/analytics/utils/formatAnalyticsTime";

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
