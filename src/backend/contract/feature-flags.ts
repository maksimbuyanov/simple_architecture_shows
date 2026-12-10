import type { FeatureFlagGroup, FeatureFlagValue } from "./entities";

/**
 * Контракт push-сообщений Service Worker → страница и админский доступ.
 * Базовое сообщение знает только `type`; поля конкретного типа добавляет
 * его вариант — так новые виды сообщений не ломают общий контракт.
 */

/** Учебный админ: единственный, кому разрешено менять флаги */
export const ADMIN_EMAIL = "administra@tor.ru";

/** Имена флагов, которые нужны и backend, и клиенту */
export const SHOWS_CARD_STYLE_FLAG = "shows.cardStyle";
/** Оптимистичное обновление избранного: отметить сразу, запрос — в фоне */
export const SHOWS_FAVORITES_OPTIMISTIC_FLAG = "shows.favoritesOptimistic";
/** Вычисляемый флаг идентичности: true только у bootstrap-админа */
export const IS_ADMIN_FLAG = "admin.isAdmin";

/** Общий конверт push-сообщения: у любого сообщения есть только `type` */
export interface SwMessage {
	type: string;
}

export const FEATURE_FLAG_MESSAGE_TYPE = "featureFlag" as const;

/** Смена фича-флага для конкретной аудитории */
export interface FeatureFlagMessage extends SwMessage {
	type: typeof FEATURE_FLAG_MESSAGE_TYPE;
	name: string;
	value: FeatureFlagValue;
	group: FeatureFlagGroup;
}
