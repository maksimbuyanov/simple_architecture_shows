import type { User } from "~/backend/contract/entities";
import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

/** Ключ id серверной сессии для восстановления после перезагрузки */
export const AUTH_SESSION_STORAGE_KEY = "auth.sessionId";

/** Текущий пользователь на клиенте. Источник истины — сессия на backend. */
export class AuthSession extends ListenerSyncExternalStorage {
	@observable
	accessor user: User | null = null;
	useUser = this.createHook(() => this.user);
}
export const authStorage = new AuthSession();
