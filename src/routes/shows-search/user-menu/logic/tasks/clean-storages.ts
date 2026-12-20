import { clearFavorites } from "~/routes/shows-search/tasks/clear-favorites";
import { invalidateSession } from "~/tasks/invalidate-session";

/**
 * Очистить клиентские данные пользователя:
 * id сессии, зеркало пользователя и снимок избранного.
 * Персональные данные на backend при этом сохраняются.
 *
 * Выход — сквозной сценарий: страница каталога остаётся открытой,
 * поэтому её снимок избранного чистится здесь сразу, не дожидаясь
 * размонтирования страницы.
 */
export const cleanStorages = (): void => {
	invalidateSession();
	clearFavorites();
};
