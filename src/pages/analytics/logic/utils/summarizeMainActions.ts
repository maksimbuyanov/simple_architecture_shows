import type { AnalyticsEvent } from "~/backend/contract/entities";

import { MAIN_ACTIONS, type MainActionStat } from "../types";
import { formatActionLabel } from "./formatActionLabel";

/** Счётчики по пресету «основных действий» */
export function summarizeMainActions(
	events: AnalyticsEvent[],
): MainActionStat[] {
	return MAIN_ACTIONS.map((action) => ({
		action,
		label: formatActionLabel(action),
		count: events.filter((event) => event.action === action).length,
	}));
}
