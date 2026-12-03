import type { ApiError } from "~/shared/api/errors";

/** Результат вызова: данные или явная ошибка — без исключений наружу */
export type BackendResult<T> =
	| { ok: true; data: T }
	| { ok: false; error: ApiError };

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Один обработчик 401 на всё приложение. Регистрируется на уровне App:
 * транспорт только сообщает об отказе, решение (чистка сессии, тост) — снаружи.
 */
export const setUnauthorizedHandler = (
	handler: UnauthorizedHandler | null,
): void => {
	unauthorizedHandler = handler;
};

/** Вызвать обработчик 401, если он зарегистрирован */
export const notifyUnauthorized = (): void => {
	unauthorizedHandler?.();
};
