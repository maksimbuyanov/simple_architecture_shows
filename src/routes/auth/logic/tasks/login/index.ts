import { ApiError, backendClient } from "~/libs/backend-client";
import type { User, BackendResult } from "~/libs/backend-client/types";
import { track } from "~/libs/analytics";
import { authSessionStorage, userStorage } from "~/storages/user";

import { normalizeEmail } from "./normalizeEmail";

/**
 * Вход по email: backend открывает сессию, клиент запоминает её id
 * для восстановления и кладёт пользователя в хранилище.
 * При смене пользователя компонент FeatureFlags обновит флаги.
 */
export const login = async (input: string): Promise<BackendResult<User>> => {
	const email = normalizeEmail(input);
	if (email.length === 0) {
		track("loginFailed", { reason: "empty-email" });
		return {
			ok: false,
			error: new ApiError("Введите email", "BAD_REQUEST"),
		};
	}

	const result = await backendClient.login({ email });
	if (!result.ok) {
		track("loginFailed", {
			reason: "backend",
			message: result.error.message,
		});
		return result;
	}

	if (!authSessionStorage.set(result.data.sessionId)) {
		track("loginFailed", { reason: "session-save" });
		return {
			ok: false,
			error: new ApiError("Не удалось сохранить сессию", "INTERNAL"),
		};
	}

	userStorage.user = result.data.user;
	track("loginSucceeded", { email: result.data.user.email });
	return { ok: true, data: result.data.user };
};
