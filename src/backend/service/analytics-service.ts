import type {
	AnalyticsAction,
	AnalyticsActionSummary,
	AnalyticsEvent,
	AnalyticsUserSummary,
	GetUserEventsParams,
	QueryAnalyticsEventsParams,
	TrackEventsParams,
} from "../contract/entities";
import { ANALYTICS_MAX_BATCH_SIZE } from "../contract/entities";
import { BackendError } from "../contract/errors";
import { ADMIN_EMAIL } from "../contract/feature-flags";
import {
	getAllEvents,
	getEventsByGroup,
	putEvents,
	queryEvents,
} from "../repository/analytics-repository";
import { getCurrentUser } from "./auth-service";

/**
 * Бизнес-логика аналитики. Сбор событий анонимен; чтение пользователей
 * и истории — только администратору (проверка на backend, а не только в UI).
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;

async function requireAdmin(): Promise<void> {
	const user = await getCurrentUser();
	if (!user || user.email !== ADMIN_EMAIL) {
		throw new BackendError(
			"UNAUTHORIZED",
			"Аналитика доступна только администратору",
		);
	}
}

function validateEvent(event: AnalyticsEvent): void {
	if (!event || typeof event !== "object") {
		throw new BackendError("BAD_REQUEST", "Некорректное событие");
	}
	if (typeof event.id !== "string" || event.id.length === 0) {
		throw new BackendError("BAD_REQUEST", "Событие без id");
	}
	if (typeof event.action !== "string" || event.action.length === 0) {
		throw new BackendError("BAD_REQUEST", "Событие без action");
	}
	if (
		typeof event.occurredAt !== "number" ||
		!Number.isFinite(event.occurredAt)
	) {
		throw new BackendError("BAD_REQUEST", "Некорректное occurredAt");
	}
	if (typeof event.browserId !== "string" || event.browserId.length === 0) {
		throw new BackendError("BAD_REQUEST", "Событие без browserId");
	}
	if (typeof event.tabId !== "string" || event.tabId.length === 0) {
		throw new BackendError("BAD_REQUEST", "Событие без tabId");
	}
	if (typeof event.tabVersion !== "number") {
		throw new BackendError("BAD_REQUEST", "Событие без tabVersion");
	}
	if (
		event.userId !== null &&
		(typeof event.userId !== "string" || event.userId.length === 0)
	) {
		throw new BackendError("BAD_REQUEST", "Некорректный userId");
	}
}

/** Принять пачку событий от клиента; пустую и слишком большую — отклонить */
export async function trackEvents(params: TrackEventsParams): Promise<null> {
	const events = params?.events;
	if (!Array.isArray(events) || events.length === 0) {
		throw new BackendError("BAD_REQUEST", "Пустая пачка событий");
	}
	if (events.length > ANALYTICS_MAX_BATCH_SIZE) {
		throw new BackendError(
			"BAD_REQUEST",
			`Слишком большая пачка: ${events.length} > ${ANALYTICS_MAX_BATCH_SIZE}`,
		);
	}
	for (const event of events) {
		validateEvent(event);
	}
	await putEvents(events);
	return null;
}

/** Сводка по всем группам: авторизованные по email, анонимы по browserId */
export async function listAnalyticsUsers(): Promise<AnalyticsUserSummary[]> {
	await requireAdmin();
	const records = await getAllEvents();
	const summaries = new Map<string, AnalyticsUserSummary>();
	const sessionTabs = new Map<string, Set<string>>();

	for (const record of records) {
		const existing = summaries.get(record.groupKey);
		if (!existing) {
			summaries.set(record.groupKey, {
				groupKey: record.groupKey,
				kind: record.userId ? "authenticated" : "anonymous",
				email: record.userId,
				browserId: record.userId ? null : record.browserId,
				eventCount: 1,
				firstActivityAt: record.occurredAt,
				lastActivityAt: record.occurredAt,
				sessionCount: 0,
			});
		} else {
			existing.eventCount += 1;
			existing.firstActivityAt = Math.min(
				existing.firstActivityAt,
				record.occurredAt,
			);
			existing.lastActivityAt = Math.max(
				existing.lastActivityAt,
				record.occurredAt,
			);
		}

		const tabs = sessionTabs.get(record.groupKey) ?? new Set<string>();
		tabs.add(record.tabId);
		sessionTabs.set(record.groupKey, tabs);
	}

	for (const [groupKey, tabs] of sessionTabs) {
		const summary = summaries.get(groupKey);
		if (summary) {
			summary.sessionCount = tabs.size;
		}
	}

	return [...summaries.values()].sort(
		(a, b) => b.lastActivityAt - a.lastActivityAt,
	);
}

/** История одной группы в хронологическом порядке */
export async function listAnalyticsEvents(
	params: GetUserEventsParams,
): Promise<AnalyticsEvent[]> {
	await requireAdmin();
	if (!params || typeof params.groupKey !== "string") {
		throw new BackendError("BAD_REQUEST", "Не указан groupKey");
	}
	return getEventsByGroup(params.groupKey);
}

/** Общий список событий с фильтрами для страницы просмотра событий */
export async function queryAnalyticsEvents(
	params: QueryAnalyticsEventsParams,
): Promise<AnalyticsEvent[]> {
	await requireAdmin();
	if (!params || typeof params !== "object") {
		throw new BackendError("BAD_REQUEST", "Некорректные фильтры событий");
	}
	if (
		params.from !== undefined &&
		(typeof params.from !== "number" || !Number.isFinite(params.from))
	) {
		throw new BackendError("BAD_REQUEST", "Некорректное начало диапазона");
	}
	if (
		params.to !== undefined &&
		(typeof params.to !== "number" || !Number.isFinite(params.to))
	) {
		throw new BackendError("BAD_REQUEST", "Некорректный конец диапазона");
	}
	if (
		params.order !== undefined &&
		params.order !== "asc" &&
		params.order !== "desc"
	) {
		throw new BackendError("BAD_REQUEST", "Некорректный порядок сортировки");
	}
	return queryEvents(params);
}

/** Агрегаты по типам действий за сутки и среднее в день за неделю */
export async function getAnalyticsActionSummaries(): Promise<
	AnalyticsActionSummary[]
> {
	await requireAdmin();
	const records = await getAllEvents();
	const now = Date.now();
	const last24hFrom = now - DAY_MS;
	const weekFrom = now - WEEK_DAYS * DAY_MS;
	const buckets = new Map<
		AnalyticsAction,
		{ last24h: number; weekCount: number }
	>();

	for (const record of records) {
		const bucket = buckets.get(record.action) ?? {
			last24h: 0,
			weekCount: 0,
		};
		if (record.occurredAt >= last24hFrom) {
			bucket.last24h += 1;
		}
		if (record.occurredAt >= weekFrom) {
			bucket.weekCount += 1;
		}
		buckets.set(record.action, bucket);
	}

	return [...buckets.entries()].map(([action, bucket]) => ({
		action,
		last24h: bucket.last24h,
		weeklyDailyAverage: Math.round((bucket.weekCount / WEEK_DAYS) * 100) / 100,
	}));
}
