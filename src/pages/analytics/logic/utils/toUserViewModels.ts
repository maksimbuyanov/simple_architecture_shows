import type { AnalyticsUserSummary } from "~/backend/contract/entities";

import type { AnalyticsUserView } from "../types";
import { formatAnalyticsTime } from "./formatAnalyticsTime";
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
