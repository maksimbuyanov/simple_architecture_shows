import type {User} from "../backend/contract/entities";
import {ListenerSyncExternalStorage} from "../core/ListenerSyncExternalStorage";
import {observable} from "../shared/decorators/observable";

/** Ключ id серверной сессии для восстановления после перезагрузки */
export const AUTH_SESSION_STORAGE_KEY = "auth.sessionId";

/**
 * Супер-общий пользователь: нужен и странице логина, и глубоким виджетам.
 * Живёт вне модулей, чтобы не появлялось импортов между соседними модулями.
 */
export class UserStore extends ListenerSyncExternalStorage {
	@observable
	accessor user: User | null = null;
	useUser = this.createHook(() => this.user);
}
export const userStorage = new UserStore();
