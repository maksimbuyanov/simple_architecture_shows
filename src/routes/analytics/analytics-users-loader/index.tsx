import { usePresenter } from "./logic/presenter";

/** Headless-компонент: загружает пользователей аналитики в общий store страницы */
export function AnalyticsUsersLoader() {
	usePresenter();

	return null;
}
