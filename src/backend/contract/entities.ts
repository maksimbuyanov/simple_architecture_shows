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
