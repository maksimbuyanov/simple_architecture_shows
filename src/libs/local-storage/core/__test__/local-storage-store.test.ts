// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocalStorageStore } from "../local-storage-store";

function storageError(name: "SecurityError" | "QuotaExceededError") {
	return new DOMException("storage unavailable", name);
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe("LocalStorageStore", () => {
	it("get возвращает null при SecurityError", () => {
		vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
			throw storageError("SecurityError");
		});

		expect(new LocalStorageStore("k").get()).toBeNull();
	});

	it("set возвращает false при QuotaExceededError", () => {
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw storageError("QuotaExceededError");
		});

		expect(new LocalStorageStore("k").set("v")).toBe(false);
	});

	it("remove не бросает при SecurityError", () => {
		vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
			throw storageError("SecurityError");
		});

		expect(() => new LocalStorageStore("k").remove()).not.toThrow();
	});

	it("хранит и читает значение по своему ключу", () => {
		const store = new LocalStorageStore("name");

		expect(store.set("hello")).toBe(true);
		expect(store.get()).toBe("hello");
		expect(store.remove()).toBeUndefined();
		expect(store.get()).toBeNull();
	});
});
