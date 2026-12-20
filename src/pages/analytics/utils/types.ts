import type { AnalyticsAction } from "~/libs/backend-client/types";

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

/** Пресет «основных действий» для дашборда и подсветки в истории */
export const MAIN_ACTIONS: readonly AnalyticsAction[] = [
	"pageView",
	"searchExecuted",
	"favoriteAdded",
	"favoriteRemoved",
	"loginSucceeded",
	"logout",
];

export type AnalyticsPageMode = "users" | "events";
