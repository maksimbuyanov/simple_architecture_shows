/**
 * Типизированные ошибки «серверного слоя».
 * Router превращает их в код ответа, остальные ошибки — в INTERNAL.
 */
export type BackendErrorCode =
	| "UNKNOWN_COMMAND"
	| "BAD_REQUEST"
	| "UNAUTHORIZED"
	| "INTERNAL";

export class BackendError extends Error {
	readonly code: BackendErrorCode;

	constructor(code: BackendErrorCode, message: string) {
		super(message);
		this.name = "BackendError";
		this.code = code;
	}
}
