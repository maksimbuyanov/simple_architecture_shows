type ServerMessageListener = (message: unknown) => void;

const listeners = new Set<ServerMessageListener>();
let listening = false;

function isServiceWorkerSupported(): boolean {
	return typeof navigator !== "undefined" && "serviceWorker" in navigator;
}

function handleMessage(event: MessageEvent<unknown>): void {
	// копия набора: listener может отписаться прямо во время обхода
	for (const listener of [...listeners]) {
		listener(event.data);
	}
}

function startListening(): void {
	if (listening || !isServiceWorkerSupported()) {
		return;
	}
	navigator.serviceWorker.addEventListener("message", handleMessage);
	listening = true;
}

function stopListening(): void {
	if (!listening) {
		return;
	}
	if (isServiceWorkerSupported()) {
		navigator.serviceWorker.removeEventListener("message", handleMessage);
	}
	listening = false;
}

/**
 * Подписка на push-сообщения backend.
 * Транспорт не знает их формат и передаёт `event.data` как есть;
 * возвращает функцию отписки. Без Service Worker становится no-op.
 */
export function subscribeToServerMessages(
	listener: ServerMessageListener,
): () => void {
	if (!isServiceWorkerSupported()) {
		return () => undefined;
	}

	listeners.add(listener);
	startListening();
	return () => {
		if (!listeners.delete(listener)) {
			return;
		}
		if (listeners.size === 0) {
			stopListening();
		}
	};
}
