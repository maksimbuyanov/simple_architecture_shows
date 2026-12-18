// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	vi.resetModules();
});

describe("getTabIdentity", () => {
	it("в рамках одной загрузки возвращает один и тот же объект", async () => {
		const { getTabIdentity } = await import("../tab-identity");

		expect(getTabIdentity()).toBe(getTabIdentity());
	});

	it("tabId и browserId стабильны, а tabVersion растёт после перезагрузки", async () => {
		const first = (await import("../tab-identity")).getTabIdentity();
		expect(first.tabVersion).toBe(1);

		vi.resetModules();
		const second = (await import("../tab-identity")).getTabIdentity();

		expect(second.tabId).toBe(first.tabId);
		expect(second.browserId).toBe(first.browserId);
		expect(second.tabVersion).toBe(2);
	});

	it("новая вкладка получает новый tabId", async () => {
		const first = (await import("../tab-identity")).getTabIdentity();

		sessionStorage.clear();
		vi.resetModules();
		const second = (await import("../tab-identity")).getTabIdentity();

		expect(second.tabId).not.toBe(first.tabId);
		expect(second.browserId).toBe(first.browserId);
	});
});
