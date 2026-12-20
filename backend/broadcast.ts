import type { SwMessage } from "./contract/feature-flags";

/** Минимальный контракт клиента, нужный для рассылки */
export interface SwClient {
	postMessage(message: unknown): void;
}

/** Минимальный контракт `self.clients` Service Worker */
export interface SwClients {
	matchAll(options?: {
		type?: string;
		includeUncontrolled?: boolean;
	}): Promise<readonly SwClient[]>;
}

/**
 * Разослать push-сообщение всем открытым вкладкам.
 * `includeUncontrolled` — чтобы событие получили и ещё не управляемые вкладки.
 */
export async function broadcastToClients<M extends SwMessage>(
	clients: SwClients,
	message: M,
): Promise<void> {
	const targets = await clients.matchAll({
		type: "window",
		includeUncontrolled: true,
	});
	for (const target of targets) {
		target.postMessage(message);
	}
}
