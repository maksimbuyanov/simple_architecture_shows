import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AnalyticsEvent } from "~/libs/backend-client/types";

vi.mock("~/libs/backend-client", async (importOriginal) => ({
	...(await importOriginal<typeof import("~/libs/backend-client")>()),
	backendClient: { trackEvents: vi.fn() },
}));

function makeEvent(id: string): AnalyticsEvent {
	return {
		id,
		userId: null,
		browserId: "browser-1",
		tabId: "tab-1",
		tabVersion: 1,
		occurredAt: 1,
		action: "pageView",
	};
}

async function load() {
	const runtime = await import("../analytics-runtime");
	const { backendClient } = await import("~/libs/backend-client");
	const trackEvents = vi.mocked(backendClient.trackEvents);
	trackEvents.mockResolvedValue({ ok: true, data: null });
	return { runtime, trackEvents };
}

beforeEach(() => {
	vi.resetModules();
});

describe("analytics-runtime", () => {
	it("делит пачку на части не больше лимита backend", async () => {
		const { runtime, trackEvents } = await load();
		runtime.confirmAnalyticsIdentity();
		for (let index = 0; index < 600; index += 1) {
			runtime.analyticsBuffer.push(makeEvent(`e${index}`));
		}

		await runtime.analyticsFlusher.flush();

		const calls = trackEvents.mock.calls;
		expect(calls).toHaveLength(2);
		expect(calls[0][0].events).toHaveLength(500);
		expect(calls[1][0].events).toHaveLength(100);
		expect(runtime.analyticsBuffer.size()).toBe(0);
	});

	it("не отправляет события до подтверждения личности и бэкфиллит userId", async () => {
		const { runtime, trackEvents } = await load();
		runtime.setUserResolver(() => "user@example.com");
		const event = makeEvent("e1");
		runtime.analyticsBuffer.push(event);

		await runtime.analyticsFlusher.flush();
		expect(trackEvents).not.toHaveBeenCalled();

		runtime.confirmAnalyticsIdentity();
		await runtime.analyticsFlusher.flush();

		expect(event.userId).toBe("user@example.com");
		expect(trackEvents).toHaveBeenCalledTimes(1);
		expect(trackEvents.mock.calls[0][0].events[0].userId).toBe(
			"user@example.com",
		);
	});
});
