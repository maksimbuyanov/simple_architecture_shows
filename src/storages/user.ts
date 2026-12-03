import type {User} from "../backend/contract/entities";
import {BaseStorage} from "../libs/base-storage";
import {LocalStorageStore} from "../libs/local-storage";
import {observable} from "../shared/decorators/observable";

/** Ключ id серверной сессии для восстановления после перезагрузки */
export const AUTH_SESSION_STORAGE_KEY = "auth.sessionId";

/** Единый инстанс хранилища сессии */
export const authSessionStorage = new LocalStorageStore(AUTH_SESSION_STORAGE_KEY);

/**
 * Супер-общий пользователь: нужен и странице логина, и глубоким виджетам.
 * Живёт вне модулей, чтобы не появлялось импортов между соседними модулями.
 */
export class UserStore extends BaseStorage {
	@observable
	accessor user: User | null = null;
	useUser = this.createHook(() => this.user);
}
export const userStorage = new UserStore();
