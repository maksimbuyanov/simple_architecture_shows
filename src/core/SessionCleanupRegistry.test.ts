import { describe, expect, it, vi } from "vitest";

import { SessionCleanupRegistry } from "./SessionCleanupRegistry";

describe("SessionCleanupRegistry", () => {
	it("вызывает все зарегистрированные очистки", () => {
		const registry = SessionCleanupRegistry.create();
		const first = vi.fn();
		const second = vi.fn();

		registry.register(first);
		registry.register(second);
		registry.run();

		expect(first).toHaveBeenCalledOnce();
		expect(second).toHaveBeenCalledOnce();
	});

	it("не вызывает очистку после её отмены", () => {
		const registry = SessionCleanupRegistry.create();
		const cleanup = vi.fn();
		const unregister = registry.register(cleanup);

		unregister();
		registry.run();

		expect(cleanup).not.toHaveBeenCalled();
	});
});
