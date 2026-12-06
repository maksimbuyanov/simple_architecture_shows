import type { User } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";
import { loadFeatureFlags } from "~/libs/feature-flags";
import { ApiError } from "~/shared/api/errors";
import { authSessionStorage, userStorage } from "~/storages/user";

/**
 * Вход по email: backend открывает сессию, клиент запоминает её id
 * для восстановления и кладёт пользователя в хранилище.
 */
export const login = async (input: string): Promise<BackendResult<User>> => {
	const email = input.trim().toLowerCase();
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

	await loadFeatureFlags(result.data.user);
	userStorage.user = result.data.user;
	return { ok: true, data: result.data.user };
};
