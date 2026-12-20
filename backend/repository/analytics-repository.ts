import type {
	AnalyticsEvent,
	QueryAnalyticsEventsParams,
} from "../contract/entities";
import { INDEX_EVENTS_GROUP_KEY, STORE_EVENTS, withStore } from "./database";

/**
 * Репозиторий аналитических событий — аналог таблицы events в будущей
 * серверной БД. Ключ записи — id события (повторная отправка идемпотентна),
 * группировка — по полю groupKey.
 */

export interface AnalyticsEventRecord extends AnalyticsEvent {
	groupKey: string;
}

/** Ключ группы: авторизованный — по email, аноним — по browserId */
function resolveGroupKey(event: AnalyticsEvent): string {
	return event.userId ? `user:${event.userId}` : `anonymous:${event.browserId}`;
}

export async function putEvents(events: AnalyticsEvent[]): Promise<void> {
	if (events.length === 0) {
		return;
	}
	const records: AnalyticsEventRecord[] = events.map((event) => ({
		...event,
		groupKey: resolveGroupKey(event),
	}));

	await withStore(STORE_EVENTS, "readwrite", (store) => {
		let last: IDBRequest<IDBValidKey> | null = null;
		for (const record of records) {
			last = store.put(record);
		}
		return last as IDBRequest<IDBValidKey>;
	});
}

export async function getAllEvents(): Promise<AnalyticsEventRecord[]> {
	const records = (await withStore(STORE_EVENTS, "readonly", (store) =>
		store.getAll(),
	)) as AnalyticsEventRecord[];
	return records.sort((a, b) => a.occurredAt - b.occurredAt);
}

export async function getEventsByGroup(
	groupKey: string,
): Promise<AnalyticsEvent[]> {
	const records = (await withStore(STORE_EVENTS, "readonly", (store) =>
		store.index(INDEX_EVENTS_GROUP_KEY).getAll(IDBKeyRange.only(groupKey)),
	)) as AnalyticsEventRecord[];
	return records
		.sort((a, b) => a.occurredAt - b.occurredAt)
		.map(({ groupKey: _groupKey, ...event }) => event);
}

function matchesQuery(
	record: AnalyticsEventRecord,
	filter: QueryAnalyticsEventsParams,
): boolean {
	if (filter.action && record.action !== filter.action) {
		return false;
	}
	if (filter.userId && record.userId !== filter.userId) {
		return false;
	}
	// browserId/tabId показываются в UI сокращёнными, поэтому матчим по префиксу
	if (filter.browserId && !record.browserId.startsWith(filter.browserId)) {
		return false;
	}
	if (filter.tabId && !record.tabId.startsWith(filter.tabId)) {
		return false;
	}
	if (filter.from !== undefined && record.occurredAt < filter.from) {
		return false;
	}
	if (filter.to !== undefined && record.occurredAt > filter.to) {
		return false;
	}
	return true;
}

/** Общий список событий по фильтрам; по умолчанию сначала новые */
export async function queryEvents(
	filter: QueryAnalyticsEventsParams,
): Promise<AnalyticsEvent[]> {
	const records = await getAllEvents();
	const order = filter.order ?? "desc";
	return records
		.filter((record) => matchesQuery(record, filter))
		.sort((a, b) =>
			order === "asc"
				? a.occurredAt - b.occurredAt
				: b.occurredAt - a.occurredAt,
		)
		.map(({ groupKey: _groupKey, ...event }) => event);
}
