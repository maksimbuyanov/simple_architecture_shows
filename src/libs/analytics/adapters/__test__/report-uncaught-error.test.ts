import { beforeEach, describe, expect, it, vi } from "vitest";

import { reportUncaughtError } from "../report-uncaught-error";
import { track } from "../track";

vi.mock("../track", () => ({ track: vi.fn() }));

beforeEach(() => {
	vi.clearAllMocks();
});

describe("reportUncaughtError", () => {
	it("отправляет событие uncaughtError с источником и сообщением", () => {
		reportUncaughtError(new Error("boom"), "react");

		expect(track).toHaveBeenCalledWith("uncaughtError", {
			source: "react",
			message: "boom",
		});
	});
});
