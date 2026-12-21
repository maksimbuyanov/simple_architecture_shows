import { usePresenter } from "./logic/presenter";

/**
 * Headless-компонент: слушает push-сообщения backend на уровне приложения.
 * Сортировка и применение сообщений — в routeServerMessage.
 */
export function ServerMessageListener() {
	usePresenter();

	return null;
}
