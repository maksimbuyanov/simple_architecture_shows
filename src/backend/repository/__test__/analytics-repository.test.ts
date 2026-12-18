// @vitest-environment jsdom
import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsEvent } from "~/backend/contract/entities";

const DB_NAME = "tv-shows-explorer";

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

function deleteDatabase(): Promise<void> {
	return new Promise((resolve) => {
		const request = indexedDB.deleteDatabase(DB_NAME);
		request.onsuccess = () => resolve();
		request.onerror = () => resolve();
		request.onblocked = () => resolve();
	});
}

beforeEach(async () => {
	vi.resetModules();
	await deleteDatabase();
});

afterEach(async () => {
	const { getDatabase } = await import("../database");
	(await getDatabase()).close();
});

describe("analytics-repository (fake-indexeddb)", () => {
	it("группирует авторизованных по email, анонимов — по browserId", async () => {
		const { getAllEvents, putEvents } = await import("../analytics-repository");

		await putEvents([
			makeEvent({ id: "e1", occurredAt: 100 }),
			makeEvent({
				id: "e2",
				userId: null,
				browserId: "anon-2",
				occurredAt: 200,
			}),
		]);

		const events = await getAllEvents();

		expect(events.map((event) => event.id)).toEqual(["e1", "e2"]);
		expect(events[0].groupKey).toBe("user:user@example.com");
		expect(events[1].groupKey).toBe("anonymous:anon-2");
	});

	it("возвращает события группы по времени и без служебного groupKey", async () => {
		const { getEventsByGroup, putEvents } = await import(
			"../analytics-repository"
		);

		await putEvents([
			makeEvent({ id: "a", occurredAt: 300, userId: "a@example.com" }),
			makeEvent({ id: "b", occurredAt: 100, userId: "a@example.com" }),
			makeEvent({ id: "c", occurredAt: 200, userId: "b@example.com" }),
		]);

		const events = await getEventsByGroup("user:a@example.com");

		expect(events.map((event) => event.id)).toEqual(["b", "a"]);
		expect("groupKey" in events[0]).toBe(false);
	});

	it("повторная запись с тем же id не создаёт дубль", async () => {
		const { getAllEvents, putEvents } = await import("../analytics-repository");
		const event = makeEvent({ id: "dup" });

		await putEvents([event]);
		await putEvents([event]);

		expect(await getAllEvents()).toHaveLength(1);
	});

	it("queryEvents фильтрует по действию, пользователю, браузеру, вкладке и дате", async () => {
		const { putEvents, queryEvents } = await import("../analytics-repository");
		await putEvents([
			makeEvent({
				id: "1",
				action: "pageView",
				userId: "a@example.com",
				browserId: "b-1",
				tabId: "tab-1",
				occurredAt: 1000,
			}),
			makeEvent({
				id: "2",
				action: "searchExecuted",
				userId: "a@example.com",
				browserId: "b-1",
				tabId: "tab-2",
				occurredAt: 2000,
			}),
			makeEvent({
				id: "3",
				action: "pageView",
				userId: null,
				browserId: "b-2",
				tabId: "tab-1",
				occurredAt: 3000,
			}),
		]);

		expect(
			(await queryEvents({ action: "pageView" })).map((event) => event.id),
		).toEqual(["3", "1"]);
		expect(
			(await queryEvents({ userId: "a@example.com", order: "asc" })).map(
				(event) => event.id,
			),
		).toEqual(["1", "2"]);
		expect(
			(await queryEvents({ browserId: "b-2" })).map((event) => event.id),
		).toEqual(["3"]);
		expect(
			(await queryEvents({ browserId: "b-", order: "asc" })).map(
				(event) => event.id,
			),
		).toEqual(["1", "2", "3"]);
		expect(
			(await queryEvents({ tabId: "tab-1", order: "asc" })).map(
				(event) => event.id,
			),
		).toEqual(["1", "3"]);
		expect(
			(await queryEvents({ from: 1500, to: 2500 })).map((event) => event.id),
		).toEqual(["2"]);
	});
});
