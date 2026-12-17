import { afterEach, describe, expect, it, vi } from "vitest";

import { fakeWaiter } from "../fakeWaiter";

afterEach(() => {
	vi.useRealTimers();
});

describe("fakeWaiter", () => {
	it("ждёт не меньше delay и возвращает результат промиса", async () => {
		vi.useFakeTimers();
		const pending = fakeWaiter(Promise.resolve("ok"), 500);
		let settled = false;
		void pending.then(() => {
			settled = true;
		});

		await vi.advanceTimersByTimeAsync(499);
		expect(settled).toBe(false);

		await vi.advanceTimersByTimeAsync(1);
		await expect(pending).resolves.toBe("ok");
	});
});
