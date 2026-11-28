import type {
	LoginParams,
	LoginResult,
	LogoutParams,
	RestoreParams,
	User,
} from "../contract/entities";
import { BackendError } from "../contract/errors";

/**
 * Авторизация без пароля: email — и логин, и ключ персональных данных.
 * Сессия живёт в памяти Service Worker и имеет id и срок жизни.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 7 дней; после этого restore отвечает UNAUTHORIZED */
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface Session {
	id: string;
	user: User;
	expiresAt: number;
}

let currentSession: Session | null = null;

export function normalizeEmail(email: string): string {
	return email.trim().toLowerCase();
}

function isExpired(session: Session, now = Date.now()): boolean {
	return now > session.expiresAt;
}

/** Вход по email: открывает новую сессию и возвращает её id */
export async function login(params: LoginParams): Promise<LoginResult> {
	const email = normalizeEmail(params.email);
	if (!EMAIL_PATTERN.test(email)) {
		throw new BackendError("BAD_REQUEST", "Введите корректный email");
	}

	currentSession = {
		id: crypto.randomUUID(),
		user: { email },
		expiresAt: Date.now() + SESSION_TTL_MS,
	};

	return { user: currentSession.user, sessionId: currentSession.id };
}

/** Проверка сессии по id: вернуть пользователя или отказать */
export async function restore(params: RestoreParams): Promise<User> {
	const session = currentSession;

	if (!session || session.id !== params.sessionId) {
		throw new BackendError("UNAUTHORIZED", "Сессия неактивна, войдите заново");
	}
	if (isExpired(session)) {
		currentSession = null;
		throw new BackendError("UNAUTHORIZED", "Сессия истекла, войдите заново");
	}

	return session.user;
}

/** Закрыть сессию, если передан её id; чужая сессия не затрагивается */
export async function logout(params: LogoutParams): Promise<null> {
	if (currentSession?.id === params.sessionId) {
		currentSession = null;
	}
	return null;
}

export function getCurrentUser(): User | null {
	if (!currentSession) {
		return null;
	}
	if (isExpired(currentSession)) {
		currentSession = null;
		return null;
	}
	return currentSession.user;
}

/** Для тестов: сбросить серверную сессию */
export function resetSession(): void {
	currentSession = null;
}
