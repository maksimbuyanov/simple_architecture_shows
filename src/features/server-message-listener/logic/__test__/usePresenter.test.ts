// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendClient } from "~/libs/backend-client";

import { routeServerMessage } from "../tasks/route-server-message";
import { usePresenter } from "../usePresenter";

vi.mock("~/libs/backend-client", () => ({
	backendClient: { onMessage: vi.fn() },
}));
vi.mock("../tasks/route-server-message", () => ({
	routeServerMessage: vi.fn(),
}));

const mockedOnMessage = vi.mocked(backendClient.onMessage);
const mockedRouteServerMessage = vi.mocked(routeServerMessage);

let messageListener: ((message: unknown) => void) | undefined;

beforeEach(() => {
	vi.clearAllMocks();
	messageListener = undefined;
});

afterEach(() => {
	cleanup();
});

describe("ServerMessageListener presenter", () => {
	it("передаёт входящие сообщения в routeServerMessage", () => {
		mockedOnMessage.mockImplementation((listener) => {
			messageListener = listener;
			return () => undefined;
		});

		renderHook(() => usePresenter());

		expect(mockedOnMessage).toHaveBeenCalledTimes(1);
		act(() => {
			messageListener?.({ type: "featureFlag" });
		});
		expect(mockedRouteServerMessage).toHaveBeenCalledWith({
			type: "featureFlag",
		});
	});

	it("отписывается при размонтировании", () => {
		const unsubscribe = vi.fn();
		mockedOnMessage.mockReturnValue(unsubscribe);

		const { unmount } = renderHook(() => usePresenter());
		unmount();

		expect(unsubscribe).toHaveBeenCalledOnce();
	});
});
