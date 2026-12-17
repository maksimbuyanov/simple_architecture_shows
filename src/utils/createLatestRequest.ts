/**
 * Создаёт функцию начала новой асинхронной операции в своей группе:
 * возвращённый AbortSignal отменяется при следующем вызове этой функции.
 * У разных групп сигналы независимы.
 */
export const createLatestRequest = () => {
	let current: AbortController | null = null;

	return (): AbortSignal => {
		current?.abort();
		current = new AbortController();
		return current.signal;
	};
};
