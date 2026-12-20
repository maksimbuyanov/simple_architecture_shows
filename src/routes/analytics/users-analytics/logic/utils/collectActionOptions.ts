import type {
	AnalyticsAction,
	AnalyticsEvent,
} from "~/libs/backend-client/types";
import type { ActionOption } from "~/routes/analytics/users-analytics/utils/types";
import { formatActionLabel } from "~/routes/analytics/utils/formatActionLabel";

/** Уникальные действия истории с подписями и количеством событий */
export function collectActionOptions(events: AnalyticsEvent[]): ActionOption[] {
	const counts = new Map<AnalyticsAction, number>();
	for (const event of events) {
		counts.set(event.action, (counts.get(event.action) ?? 0) + 1);
	}
	return [...counts.entries()]
		.map(([action, count]) => ({
			action,
			label: formatActionLabel(action),
			count,
		}))
		.sort((a, b) => a.label.localeCompare(b.label, "ru"));
}
