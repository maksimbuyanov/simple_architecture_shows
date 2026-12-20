import type { BackendErrorCode } from "../../../../backend/contract/errors";

/** Ошибка клиента API: всегда объект Error, код — из контракта backend */
export class ApiError extends Error {
	readonly code?: BackendErrorCode;

	constructor(message: string, code?: BackendErrorCode) {
		super(message);
		this.name = "ApiError";
		this.code = code;
	}
}

/** 401 от backend: сессия неактивна. Обрабатывается и как обычная ошибка */
export class AuthError extends ApiError {
	constructor(message = "Требуется авторизация") {
		super(message, "UNAUTHORIZED");
		this.name = "AuthError";
	}
}
