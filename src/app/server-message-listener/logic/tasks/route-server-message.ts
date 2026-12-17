import { applyFeatureFlagMessage } from "~/libs/feature-flags";

/**
 * Маршрутизация входящих push-сообщений backend по фичам.
 * Неизвестные типы сообщений игнорируются; новые обработчики добавляются сюда.
 */
export const routeServerMessage = (message: unknown): void => {
	applyFeatureFlagMessage(message);
};
