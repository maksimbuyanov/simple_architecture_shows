// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import {
	getStoredItem,
	removeStoredItem,
	setStoredItem,
} from "./safe-local-storage";

function storageError(name: "SecurityError" | "QuotaExceededError") {
	return new DOMException("storage unavailable", name);
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe("safe-local-storage", () => {
	it("getStoredItem возвращает null при SecurityError", () => {
		vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
			throw storageError("SecurityError");
		});

		expect(getStoredItem("k")).toBeNull();
	});

	it("setStoredItem возвращает false при QuotaExceededError", () => {
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw storageError("QuotaExceededError");
		});

		expect(setStoredItem("k", "v")).toBe(false);
	});

	it("removeStoredItem не бросает при SecurityError", () => {
		vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
			throw storageError("SecurityError");
		});

		expect(() => removeStoredItem("k")).not.toThrow();
	});
});
