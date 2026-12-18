import type {
	AnalyticsAction,
	AnalyticsEvent,
} from "~/backend/contract/entities";
import { parseDateTimeLocal } from "~/pages/analytics/logic/utils/parseDateTimeLocal";

export interface AnalyticsEventFilter {
	/** Значение поля datetime-local; пустая строка — без ограничения */
	fromTime: string;
	toTime: string;
	hiddenActions: ReadonlySet<AnalyticsAction>;
}

/** Применяет к событиям диапазон времени и скрытые типы действий */
export function filterAnalyticsEvents(
	events: AnalyticsEvent[],
	filter: AnalyticsEventFilter,
): AnalyticsEvent[] {
	const from = parseDateTimeLocal(filter.fromTime);
	// datetime-local задаёт минуту: «до» включает всю выбранную минуту
	const to = parseDateTimeLocal(filter.toTime);
	const toInclusive = to === null ? null : to + 59_999;

	return events.filter((event) => {
		if (filter.hiddenActions.has(event.action)) {
			return false;
		}
		if (from !== null && event.occurredAt < from) {
			return false;
		}
		if (toInclusive !== null && event.occurredAt > toInclusive) {
			return false;
		}
		return true;
	});
}
