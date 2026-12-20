import { usePresenter } from "./logic/usePresenter";

/**
 * Headless-компонент: слушает push-сообщения backend на уровне приложения.
 * Сортировка и применение сообщений — в routeServerMessage.
 */
export function ServerMessageListener() {
	usePresenter();

	return null;
}
