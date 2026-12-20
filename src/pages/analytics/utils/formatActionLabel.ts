import type { AnalyticsAction } from "~/libs/backend-client/types";

import { ACTION_LABELS } from "./types";

export function formatActionLabel(action: AnalyticsAction): string {
	return ACTION_LABELS[action] ?? action;
}
