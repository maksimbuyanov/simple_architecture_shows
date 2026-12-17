let currentController: AbortController | null = null;

/**
 * Начинает новый поисковый запрос: поиск, пагинация и жанры отменяют друг друга.
 * Возвращённый signal отменяется при следующем вызове.
 */
export const beginSearchRequest = (): AbortSignal => {
	currentController?.abort();
	currentController = new AbortController();
	return currentController.signal;
};
