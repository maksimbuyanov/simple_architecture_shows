// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, AuthError } from "~/libs/backend-client";
import { setUnauthorizedHandler } from "~/libs/backend-client/core/transport";

import { backendClient } from "../backend-client";

let onmessage: ((event: MessageEvent) => void) | null = null;
const postMessage = vi.fn();

class FakeMessageChannel {
	port1 = {
		set onmessage(handler: ((event: MessageEvent) => void) | null) {
			onmessage = handler;
		},
		get onmessage() {
			return onmessage;
		},
	};
	port2 = {};
}

function emit(errorCode: string) {
	onmessage?.({
		data: { ok: false, error: { code: errorCode, message: "boom" } },
	} as MessageEvent);
}

beforeEach(() => {
	vi.clearAllMocks();
	onmessage = null;
	vi.stubGlobal("crypto", { randomUUID: () => "req-1" });
	vi.stubGlobal("MessageChannel", FakeMessageChannel);
	Object.defineProperty(navigator, "serviceWorker", {
		configurable: true,
		value: { controller: { postMessage } },
	});
	setUnauthorizedHandler(null);
});

afterEach(() => {
	vi.unstubAllGlobals();
});

describe("backend-client — 401 транспорт", () => {
	it("UNAUTHORIZED не-auth: возвращает AuthError и вызывает onUnauthorized", async () => {
		const handler = vi.fn();
		setUnauthorizedHandler(handler);

		const pending = backendClient.getFavorites();
		await vi.waitFor(() => expect(postMessage).toHaveBeenCalled());
		emit("UNAUTHORIZED");

		const result = await pending;
		if (result.ok) {
			throw new Error("ожидалась ошибка");
		}
		expect(result.error).toBeInstanceOf(AuthError);
		expect(handler).toHaveBeenCalledOnce();
	});

	it("UNAUTHORIZED auth.*: возвращает AuthError, но не вызывает onUnauthorized", async () => {
		const handler = vi.fn();
		setUnauthorizedHandler(handler);

		const pending = backendClient.restore({ sessionId: "session-1" });
		await vi.waitFor(() => expect(postMessage).toHaveBeenCalled());
		emit("UNAUTHORIZED");

		const result = await pending;
		if (result.ok) {
			throw new Error("ожидалась ошибка");
		}
		expect(result.error).toBeInstanceOf(AuthError);
		expect(handler).not.toHaveBeenCalled();
	});

	it("INTERNAL: возвращает ApiError и не вызывает onUnauthorized", async () => {
		const handler = vi.fn();
		setUnauthorizedHandler(handler);

		const pending = backendClient.getFavorites();
		await vi.waitFor(() => expect(postMessage).toHaveBeenCalled());
		emit("INTERNAL");

		const result = await pending;
		if (result.ok) {
			throw new Error("ожидалась ошибка");
		}
		expect(result.error).toBeInstanceOf(ApiError);
		expect(result.error).not.toBeInstanceOf(AuthError);
		expect(handler).not.toHaveBeenCalled();
	});
});
