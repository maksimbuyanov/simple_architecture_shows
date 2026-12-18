// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";

import { installGlobalErrorTracking } from "../install-global-error-tracking";
import { track } from "../track";

vi.mock("../track", () => ({ track: vi.fn() }));

describe("installGlobalErrorTracking", () => {
	it("перехватывает ошибки окна и отклонённые промисы", () => {
		installGlobalErrorTracking();

		window.dispatchEvent(new ErrorEvent("error", { message: "boom" }));
		const rejection = new Event("unhandledrejection");
		Object.defineProperty(rejection, "reason", { value: "bad" });
		window.dispatchEvent(rejection);

		expect(track).toHaveBeenCalledWith("uncaughtError", {
			source: "window",
			message: "boom",
		});
		expect(track).toHaveBeenCalledWith("uncaughtError", {
			source: "promise",
			message: "bad",
		});
	});
});
