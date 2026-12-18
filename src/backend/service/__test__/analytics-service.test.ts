import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsEvent } from "~/backend/contract/entities";
import type { AnalyticsEventRecord } from "~/backend/repository/analytics-repository";
import {
	getAllEvents,
	getEventsByGroup,
	putEvents,
	queryEvents,
} from "~/backend/repository/analytics-repository";

import {
	getAnalyticsActionSummaries,
	listAnalyticsEvents,
	listAnalyticsUsers,
	queryAnalyticsEvents,
	trackEvents,
} from "../analytics-service";
import { getCurrentUser } from "../auth-service";

vi.mock("~/backend/repository/analytics-repository", () => ({
	getAllEvents: vi.fn(),
	getEventsByGroup: vi.fn(),
	putEvents: vi.fn(),
	queryEvents: vi.fn(),
}));
vi.mock("../auth-service", () => ({ getCurrentUser: vi.fn() }));

const ADMIN = { email: "administra@tor.ru" };
const mockedGetAll = vi.mocked(getAllEvents);
const mockedGetByGroup = vi.mocked(getEventsByGroup);
const mockedPut = vi.mocked(putEvents);
const mockedQuery = vi.mocked(queryEvents);
const mockedGetCurrentUser = vi.mocked(getCurrentUser);

function makeEvent(overrides: Partial<AnalyticsEvent> = {}): AnalyticsEvent {
	return {
		id: overrides.id ?? crypto.randomUUID(),
		userId: "user@example.com",
		browserId: "anon-1",
		tabId: "tab-1",
		tabVersion: 1,
		occurredAt: 1000,
		action: "pageView",
		...overrides,
	};
}

function makeRecord(
	overrides: Partial<AnalyticsEvent> = {},
): AnalyticsEventRecord {
	const event = makeEvent(overrides);
	return {
		...event,
		groupKey: event.userId
			? `user:${event.userId}`
			: `anonymous:${event.browserId}`,
	};
}

beforeEach(() => {
	vi.clearAllMocks();
	mockedGetCurrentUser.mockResolvedValue(ADMIN);
	mockedPut.mockResolvedValue(undefined);
});

afterEach(() => {
	vi.useRealTimers();
});

describe("trackEvents", () => {
	it("принимает валидную пачку и пишет её", async () => {
		const event = makeEvent({ id: "e1" });

		await expect(trackEvents({ events: [event] })).resolves.toBeNull();
		expect(mockedPut).toHaveBeenCalledWith([event]);
	});

	it("отклоняет пустую пачку", async () => {
		await expect(trackEvents({ events: [] })).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
		expect(mockedPut).not.toHaveBeenCalled();
	});

	it("отклоняет пачку больше лимита", async () => {
		const events = Array.from({ length: 501 }, (_, index) =>
			makeEvent({ id: `e${index}` }),
		);

		await expect(trackEvents({ events })).rejects.toMatchObject({
			code: "BAD_REQUEST",
		});
		expect(mockedPut).not.toHaveBeenCalled();
	});

	it("отклоняет событие без обязательных полей", async () => {
		await expect(
			trackEvents({ events: [makeEvent({ id: "" })] }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
		expect(mockedPut).not.toHaveBeenCalled();
	});
});

describe("listAnalyticsUsers", () => {
	it("требует администратора", async () => {
		mockedGetCurrentUser.mockResolvedValue({ email: "user@example.com" });

		await expect(listAnalyticsUsers()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	it("отказывает гостю", async () => {
		mockedGetCurrentUser.mockResolvedValue(null);

		await expect(listAnalyticsUsers()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	it("агрегирует события по группам и считает сессии", async () => {
		mockedGetAll.mockResolvedValue([
			makeRecord({
				id: "1",
				userId: "a@example.com",
				tabId: "tab-1",
				occurredAt: 100,
			}),
			makeRecord({
				id: "2",
				userId: "a@example.com",
				tabId: "tab-1",
				occurredAt: 300,
			}),
			makeRecord({
				id: "3",
				userId: "a@example.com",
				tabId: "tab-2",
				occurredAt: 200,
			}),
			makeRecord({
				id: "4",
				userId: null,
				browserId: "anon-9",
				tabId: "tab-9",
				occurredAt: 150,
			}),
		]);

		const summaries = await listAnalyticsUsers();

		expect(summaries).toEqual([
			{
				groupKey: "user:a@example.com",
				kind: "authenticated",
				email: "a@example.com",
				browserId: null,
				eventCount: 3,
				firstActivityAt: 100,
				lastActivityAt: 300,
				sessionCount: 2,
			},
			{
				groupKey: "anonymous:anon-9",
				kind: "anonymous",
				email: null,
				browserId: "anon-9",
				eventCount: 1,
				firstActivityAt: 150,
				lastActivityAt: 150,
				sessionCount: 1,
			},
		]);
	});
});

describe("listAnalyticsEvents", () => {
	it("требует администратора", async () => {
		mockedGetCurrentUser.mockResolvedValue(null);

		await expect(
			listAnalyticsEvents({ groupKey: "user:a@example.com" }),
		).rejects.toMatchObject({ code: "UNAUTHORIZED" });
		expect(mockedGetByGroup).not.toHaveBeenCalled();
	});

	it("возвращает историю запрошенной группы", async () => {
		const events = [makeEvent({ id: "1" })];
		mockedGetByGroup.mockResolvedValue(events);

		const result = await listAnalyticsEvents({
			groupKey: "user:user@example.com",
		});

		expect(mockedGetByGroup).toHaveBeenCalledWith("user:user@example.com");
		expect(result).toEqual(events);
	});
});

describe("queryAnalyticsEvents", () => {
	it("требует администратора", async () => {
		mockedGetCurrentUser.mockResolvedValue({ email: "user@example.com" });

		await expect(
			queryAnalyticsEvents({ action: "pageView" }),
		).rejects.toMatchObject({ code: "UNAUTHORIZED" });
		expect(mockedQuery).not.toHaveBeenCalled();
	});

	it("передаёт фильтры в репозиторий и возвращает события", async () => {
		const events = [makeEvent({ id: "1" })];
		mockedQuery.mockResolvedValue(events);
		const params = {
			action: "pageView" as const,
			userId: "user@example.com",
			browserId: "browser-1",
			tabId: "tab-1",
			from: 100,
			to: 200,
			order: "asc" as const,
		};

		const result = await queryAnalyticsEvents(params);

		expect(mockedQuery).toHaveBeenCalledWith(params);
		expect(result).toEqual(events);
	});

	it("отклоняет некорректный диапазон дат", async () => {
		await expect(
			queryAnalyticsEvents({ from: Number.NaN }),
		).rejects.toMatchObject({ code: "BAD_REQUEST" });
		expect(mockedQuery).not.toHaveBeenCalled();
	});
});

describe("getAnalyticsActionSummaries", () => {
	it("требует администратора", async () => {
		mockedGetCurrentUser.mockResolvedValue(null);

		await expect(getAnalyticsActionSummaries()).rejects.toMatchObject({
			code: "UNAUTHORIZED",
		});
	});

	it("считает события за 24 часа и среднее в день за 7 суток", async () => {
		vi.useFakeTimers();
		const now = new Date("2026-01-10T12:00:00Z").getTime();
		vi.setSystemTime(now);
		const DAY = 24 * 60 * 60 * 1000;
		mockedGetAll.mockResolvedValue([
			makeRecord({ id: "1", action: "pageView", occurredAt: now - 1000 }),
			makeRecord({
				id: "2",
				action: "pageView",
				occurredAt: now - 3 * DAY,
			}),
			makeRecord({
				id: "3",
				action: "pageView",
				occurredAt: now - 8 * DAY,
			}),
			makeRecord({
				id: "4",
				action: "logout",
				occurredAt: now - DAY - 1,
			}),
		]);

		const summaries = await getAnalyticsActionSummaries();

		expect(summaries).toEqual([
			{
				action: "pageView",
				last24h: 1,
				weeklyDailyAverage: Math.round((2 / 7) * 100) / 100,
			},
			{
				action: "logout",
				last24h: 0,
				weeklyDailyAverage: Math.round((1 / 7) * 100) / 100,
			},
		]);
	});
});
