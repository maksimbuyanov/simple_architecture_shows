import type { EmptyQueryRegistry } from "../EmptyQueryRegistry";

/** Пропустить запрос, если он продолжает ветку последнего пустого поиска */
export const shouldSkipRequest = (
	value: string,
	registry: EmptyQueryRegistry,
): boolean => registry.shouldSkip(value);
