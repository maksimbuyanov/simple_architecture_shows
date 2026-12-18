// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

vi.mock("../analytics-runtime", () => ({
	analyticsFlusher: {
		start: vi.fn(),
		stop: vi.fn(),
		flush: vi.fn(async () => undefined),
	},
	setUserResolver: vi.fn(),
}));
vi.mock("../install-global-error-tracking", () => ({
	installGlobalErrorTracking: vi.fn(),
}));

describe("configureAnalytics", () => {
	it("идемпотентно запускает флашер и перехватчик, обновляя резолвер", async () => {
		vi.resetModules();
		const { configureAnalytics } = await import("../configure-analytics");
		const runtime = await import("../analytics-runtime");
		const errors = await import("../install-global-error-tracking");

		configureAnalytics({ getUser: () => "a@example.com" });
		configureAnalytics({ getUser: () => "b@example.com" });

		expect(runtime.setUserResolver).toHaveBeenCalledTimes(2);
		expect(runtime.analyticsFlusher.start).toHaveBeenCalledTimes(1);
		expect(errors.installGlobalErrorTracking).toHaveBeenCalledTimes(1);

		window.dispatchEvent(new Event("pagehide"));
		expect(runtime.analyticsFlusher.flush).toHaveBeenCalledTimes(1);
	});
});
