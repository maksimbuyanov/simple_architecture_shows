import { type FeatureFlagMessage, isFeatureFlagMessage } from "./guards";

/**
 * Подписка на push-сообщения Service Worker о смене фича-флага.
 * Возвращает функцию отписки; в среде без Service Worker безопасна.
 */
export function subscribeToFeatureFlags(
	listener: (message: FeatureFlagMessage) => void,
): () => void {
	if (!("serviceWorker" in navigator)) {
		return () => undefined;
	}

	const handler = (event: MessageEvent<unknown>) => {
		if (isFeatureFlagMessage(event.data)) {
			listener(event.data);
		}
	};

	navigator.serviceWorker.addEventListener("message", handler);
	return () => {
		navigator.serviceWorker.removeEventListener("message", handler);
	};
}
