/**
 * Сущности и типы операций контракта «серверного слоя».
 * Слой не зависит от транспорта: сегодня его реализует Service Worker,
 * завтра — HTTP API на настоящем backend.
 */

export interface Show {
	id: number;
	name: string;
	genres: string[];
	summary: string | null;
	image: { medium: string; original: string } | null;
	rating: { average: number | null };
	premiered: string | null;
	status: string;
}

export interface PaginatedResult<T> {
	items: T[];
	page: number;
	pageSize: number;
	/** null — полный размер выдачи неизвестен (запасной вариант провайдера) */
	totalItems: number | null;
	totalPages: number | null;
	hasNext: boolean;
	hasPrev: boolean;
}

export interface GetShowsParams {
	/** Поисковая строка; пустая — режим каталога */
	query?: string;
	/** Выбранные жанры; шоу подходит, если содержит хотя бы один */
	genres?: string[];
	/** 1-based номер страницы */
	page?: number;
	pageSize?: number;
}

export interface GetGenresParams {
	/** Поисковая строка; жанры считаются по полной выдаче запроса */
	query: string;
}

export interface AddFavoriteParams {
	/** UI оперирует только id; данные шоу backend берёт из своего кеша */
	id: number;
}

export interface DeleteFavoriteParams {
	id: number;
}

export interface User {
	/** Нормализованный email: trim + lowercase */
	email: string;
}

export interface LoginParams {
	email: string;
}

export interface LoginResult {
	user: User;
	/** Id серверной сессии; клиент прикладывает его к restore/logout */
	sessionId: string;
}

export interface RestoreParams {
	sessionId: string;
}

export interface LogoutParams {
	sessionId: string;
}

/** Значение фича-флага: строка, число или boolean */
export type FeatureFlagValue = string | number | boolean;

/** Аудитории, для которых можно задать значение флага */
export const FEATURE_FLAG_GROUPS = ["authenticated", "guest"] as const;
export type FeatureFlagGroup = (typeof FEATURE_FLAG_GROUPS)[number];

/** Публичное состояние флага: только имя и значение для текущей группы */
export interface FeatureFlag {
	name: string;
	value: FeatureFlagValue;
}

/** Настройка флага для админки: опции и значения по группам */
export interface FeatureFlagSetting {
	name: string;
	options: readonly FeatureFlagValue[];
	values: Record<FeatureFlagGroup, FeatureFlagValue>;
}

export interface SetFeatureFlagParams {
	name: string;
	value: FeatureFlagValue;
	group: FeatureFlagGroup;
}

/** Тип аналитического действия (camelCase, прошедшее время) */
export type AnalyticsAction =
	| "pageView"
	| "searchExecuted"
	| "searchSkipped"
	| "searchCleared"
	| "genreApplied"
	| "genreRemoved"
	| "genresCleared"
	| "pageChanged"
	| "favoriteAdded"
	| "favoriteRemoved"
	| "favoritesOpened"
	| "loginSucceeded"
	| "loginFailed"
	| "logout"
	| "sessionRestored"
	| "flagChanged"
	| "flagsSaved"
	| "flagsReset"
	| "errorShown"
	| "uncaughtError";

/** Одно аналитическое событие; мета прикладывается на клиенте */
export interface AnalyticsEvent {
	id: string;
	/** Нормализованный email; null — аноним */
	userId: string | null;
	/** Стабильный id браузера */
	browserId: string;
	/** Id вкладки (sessionStorage) */
	tabId: string;
	/** Инкремент при каждой перезагрузке вкладки */
	tabVersion: number;
	/** «Время пользователя» — epoch ms на клиенте */
	occurredAt: number;
	action: AnalyticsAction;
	data?: Record<string, unknown>;
}

export interface TrackEventsParams {
	events: AnalyticsEvent[];
}

/** Максимум событий в одной пачке analytics.track (ограничение backend) */
export const ANALYTICS_MAX_BATCH_SIZE = 500;

/** Сводка по одному пользователю (авторизованному или анонимному) */
export interface AnalyticsUserSummary {
	/** "user:<email>" | "anonymous:<browserId>" */
	groupKey: string;
	kind: "authenticated" | "anonymous";
	email: string | null;
	browserId: string | null;
	eventCount: number;
	firstActivityAt: number;
	lastActivityAt: number;
	/** Число уникальных tabId */
	sessionCount: number;
}

export interface GetUserEventsParams {
	groupKey: string;
}

/** Фильтры общего списка событий для страницы просмотра событий */
export interface QueryAnalyticsEventsParams {
	action?: AnalyticsAction;
	/** Email авторизованного пользователя */
	userId?: string;
	/** Id браузера */
	browserId?: string;
	tabId?: string;
	/** Начало диапазона, epoch ms (включительно) */
	from?: number;
	/** Конец диапазона, epoch ms (включительно) */
	to?: number;
	order?: "asc" | "desc";
}

/** Агрегат по типу действия для мини-дашборда */
export interface AnalyticsActionSummary {
	action: AnalyticsAction;
	/** Сколько событий за последние 24 часа */
	last24h: number;
	/** Среднее число событий в день за последние 7 суток */
	weeklyDailyAverage: number;
}
