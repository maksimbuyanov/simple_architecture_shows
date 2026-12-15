import type { User } from "~/backend/contract/entities";
import {
	ApiError,
	type BackendResult,
	backendClient,
} from "~/libs/backend-client";
import { authSessionStorage, userStorage } from "~/storages/user";

import { normalizeEmail } from "../utils/normalizeEmail";

/**
 * Вход по email: backend открывает сессию, клиент запоминает её id
 * для восстановления и кладёт пользователя в хранилище.
 * Флаги перечитает useFeatureFlags по изменению user.
 */
export const login = async (input: string): Promise<BackendResult<User>> => {
	const email = normalizeEmail(input);
	if (email.length === 0) {
		return {
			ok: false,
			error: new ApiError("Введите email", "BAD_REQUEST"),
		};
	}

	const result = await backendClient.login({ email });
	if (!result.ok) {
		return result;
	}

	if (!authSessionStorage.set(result.data.sessionId)) {
		return {
			ok: false,
			error: new ApiError("Не удалось сохранить сессию", "INTERNAL"),
		};
	}

	userStorage.user = result.data.user;
	return { ok: true, data: result.data.user };
};
