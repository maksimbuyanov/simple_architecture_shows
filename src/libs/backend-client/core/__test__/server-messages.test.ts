// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { subscribeToServerMessages } from "../server-messages";

type MessageHandler = (event: MessageEvent<unknown>) => void;

let messageHandler: MessageHandler | undefined;
const addEventListener = vi.fn((type: string, listener: MessageHandler) => {
	if (type === "message") {
		messageHandler = listener;
	}
});
const removeEventListener = vi.fn((type: string, listener: MessageHandler) => {
	if (type === "message" && messageHandler === listener) {
		messageHandler = undefined;
	}
});

const originalServiceWorker = Object.getOwnPropertyDescriptor(
	navigator,
	"serviceWorker",
);

function emitMessage(data: unknown): void {
	messageHandler?.({ data } as MessageEvent<unknown>);
}

beforeEach(() => {
	messageHandler = undefined;
	addEventListener.mockClear();
	removeEventListener.mockClear();
	Object.defineProperty(navigator, "serviceWorker", {
		configurable: true,
		value: { addEventListener, removeEventListener },
	});
});

afterEach(() => {
	if (originalServiceWorker) {
		Object.defineProperty(navigator, "serviceWorker", originalServiceWorker);
	} else {
		Reflect.deleteProperty(navigator, "serviceWorker");
	}
});

describe("subscribeToServerMessages", () => {
	it("передаёт data из message-события Service Worker", () => {
		const listener = vi.fn();
		const unsubscribe = subscribeToServerMessages(listener);

		emitMessage({ type: "featureFlag" });

		expect(listener).toHaveBeenCalledWith({ type: "featureFlag" });
		unsubscribe();
	});

	it("ставит один message-listener на всех подписчиков", () => {
		const first = vi.fn();
		const second = vi.fn();
		const unsubscribeFirst = subscribeToServerMessages(first);
		const unsubscribeSecond = subscribeToServerMessages(second);

		emitMessage("message");

		expect(addEventListener).toHaveBeenCalledTimes(1);
		expect(first).toHaveBeenCalledWith("message");
		expect(second).toHaveBeenCalledWith("message");

		unsubscribeFirst();
		expect(removeEventListener).not.toHaveBeenCalled();

		unsubscribeSecond();
		expect(removeEventListener).toHaveBeenCalledTimes(1);
	});

	it("после отписки сообщения не приходят", () => {
		const listener = vi.fn();
		const unsubscribe = subscribeToServerMessages(listener);
		unsubscribe();

		emitMessage("message");
		expect(listener).not.toHaveBeenCalled();
	});

	it("без Service Worker возвращает безопасную отписку", () => {
		Reflect.deleteProperty(navigator, "serviceWorker");
		const listener = vi.fn();
		const unsubscribe = subscribeToServerMessages(listener);

		expect(() => unsubscribe()).not.toThrow();
		expect(addEventListener).not.toHaveBeenCalled();
	});
});
