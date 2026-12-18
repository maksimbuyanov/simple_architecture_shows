import type { AnalyticsAction } from "~/backend/contract/entities";

import { ACTION_LABELS } from "../types";

export function formatActionLabel(action: AnalyticsAction): string {
	return ACTION_LABELS[action] ?? action;
}
