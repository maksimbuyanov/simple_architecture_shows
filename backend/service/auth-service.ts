import type {
	LoginParams,
	LoginResult,
	LogoutParams,
	RestoreParams,
	User,
} from "../contract/entities";
import { BackendError } from "../contract/errors";
import type { SessionRecord } from "../repository/sessions-repository";
import {
	deleteCurrentSession,
	getCurrentSession,
	putCurrentSession,
} from "../repository/sessions-repository";

/**
 * Авторизация без пароля: email — и логин, и ключ персональных данных.
 * Сессия хранится в IndexedDB, имеет id и срок жизни; запись переживает
 * перезапуск Service Worker.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 7 дней; после этого restore отвечает UNAUTHORIZED */
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

function isExpired(session: SessionRecord, now = Date.now()): boolean {
	return now > session.expiresAt;
}

/** Вход по email: открывает новую сессию и возвращает её id */
export async function login(params: LoginParams): Promise<LoginResult> {
	const email = normalizeEmail(params.email);
	if (!EMAIL_PATTERN.test(email)) {
		throw new BackendError("BAD_REQUEST", "Введите корректный email");
	}

	const session: SessionRecord = {
		id: crypto.randomUUID(),
		user: { email },
		expiresAt: Date.now() + SESSION_TTL_MS,
	};
	await putCurrentSession(session);

	return { user: session.user, sessionId: session.id };
}

/** Проверка сессии по id: вернуть пользователя или отказать */
export async function restore(params: RestoreParams): Promise<User> {
	const session = await getCurrentSession();

	if (!session || session.id !== params.sessionId) {
		throw new BackendError("UNAUTHORIZED", "Сессия неактивна, войдите заново");
	}
	if (isExpired(session)) {
		await deleteCurrentSession();
		throw new BackendError("UNAUTHORIZED", "Сессия истекла, войдите заново");
	}

	return session.user;
}

/** Закрыть сессию, если передан её id; чужая сессия не затрагивается */
export async function logout(params: LogoutParams): Promise<null> {
	const session = await getCurrentSession();
	if (session?.id === params.sessionId) {
		await deleteCurrentSession();
	}
	return null;
}

export async function getCurrentUser(): Promise<User | null> {
	const session = await getCurrentSession();
	if (!session) {
		return null;
	}
	if (isExpired(session)) {
		await deleteCurrentSession();
		return null;
	}
	return session.user;
}

/** Для тестов: сбросить серверную сессию */
export async function resetSession(): Promise<void> {
	await deleteCurrentSession();
}
