import type { AnalyticsAction } from "~/backend/contract/entities";

/** Человекочитаемые подписи действий */
export const ACTION_LABELS: Record<AnalyticsAction, string> = {
	pageView: "Открыта страница",
	searchExecuted: "Выполнен поиск",
	searchSkipped: "Поиск в пустой ветке",
	searchCleared: "Поиск очищен",
	genreApplied: "Применён жанр",
	genreRemoved: "Снят жанр",
	genresCleared: "Жанры сброшены",
	pageChanged: "Смена страницы",
	favoriteAdded: "Добавлено в избранное",
	favoriteRemoved: "Убрано из избранного",
	favoritesOpened: "Открыто избранное",
	loginSucceeded: "Успешный вход",
	loginFailed: "Ошибка входа",
	logout: "Выход",
	sessionRestored: "Сессия восстановлена",
	flagChanged: "Изменён флаг",
	flagsSaved: "Флаги сохранены",
	flagsReset: "Флаги сброшены",
	errorShown: "Показана ошибка",
	uncaughtError: "Необработанная ошибка",
};

/** Пресет «основных действий» для блока статистики */
export const MAIN_ACTIONS: readonly AnalyticsAction[] = [
	"pageView",
	"searchExecuted",
	"favoriteAdded",
	"favoriteRemoved",
	"loginSucceeded",
	"logout",
];

export interface AnalyticsUserView {
	groupKey: string;
	label: string;
	eventCount: number;
	sessionCount: number;
	lastActivityAt: string;
}

export interface AnalyticsEventView {
	id: string;
	time: string;
	label: string;
	data: string;
	tab: string;
	/** Событие входит в пресет основных действий (подсвечивается в истории) */
	isMain: boolean;
}

export interface MainActionStat {
	action: AnalyticsAction;
	label: string;
	count: number;
}

/** Пункт списка фильтра по действиям */
export interface ActionOption {
	action: AnalyticsAction;
	label: string;
	count: number;
}

/** Готовый к отображению пункт-чекбокс фильтра по действиям */
export interface ActionFilterOption {
	action: AnalyticsAction;
	label: string;
	checked: boolean;
	onToggle: () => void;
}

/** Управление фильтрами истории действий */
export interface HistoryFilterControls {
	fromTime: string;
	toTime: string;
	actionOptions: ActionFilterOption[];
	hasActiveFilters: boolean;
	onChangeFromTime: (value: string) => void;
	onChangeToTime: (value: string) => void;
	onResetFilters: () => void;
}

export type AnalyticsPageMode = "users" | "events";

export interface MainActionDashboardRow {
	action: AnalyticsAction;
	label: string;
	last24h: number;
	weeklyDailyAverage: number;
}

export interface AnalyticsBrowserEventView {
	id: string;
	time: string;
	label: string;
	isMain: boolean;
	user: string;
	browser: string;
	tab: string;
	data: string;
}
