import type { User } from "../contract/entities";
import { STORE_SESSIONS, withStore } from "./database";

/**
 * Репозиторий серверной сессии. В отличие от сессии в памяти,
 * запись в IndexedDB переживает перезапуск Service Worker.
 * Хранится одна текущая сессия — под фиксированным ключом.
 */

const CURRENT_SESSION_KEY = "current";

export interface SessionRecord {
	id: string;
	user: User;
	expiresAt: number;
}

interface StoredSession extends SessionRecord {
	key: string;
}

function toSessionRecord(record: StoredSession): SessionRecord {
	return {
		id: record.id,
		user: record.user,
		expiresAt: record.expiresAt,
	};
}

export async function getCurrentSession(): Promise<SessionRecord | null> {
	const record = (await withStore(STORE_SESSIONS, "readonly", (store) =>
		store.get(CURRENT_SESSION_KEY),
	)) as StoredSession | undefined;
	return record ? toSessionRecord(record) : null;
}

export async function putCurrentSession(session: SessionRecord): Promise<void> {
	await withStore(STORE_SESSIONS, "readwrite", (store) =>
		store.put({ ...session, key: CURRENT_SESSION_KEY }),
	);
}

export async function deleteCurrentSession(): Promise<void> {
	await withStore(STORE_SESSIONS, "readwrite", (store) =>
		store.delete(CURRENT_SESSION_KEY),
	);
}
