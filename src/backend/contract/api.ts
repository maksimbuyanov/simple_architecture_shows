import type {
	AddFavoriteParams,
	AddFavoriteResult,
	DeleteFavoriteParams,
	DeleteFavoriteResult,
	GetGenresParams,
	GetShowsParams,
	LoginParams,
	LoginResult,
	LogoutParams,
	PaginatedResult,
	RestoreParams,
	Show,
	User,
} from "./entities";

/**
 * Контракт «серверного слоя» для UI.
 * UI общается с данными только через этот интерфейс и не знает,
 * кто его реализует: Service Worker сегодня или HTTP API завтра.
 */
export interface ShowsBackendApi {
	/** Список шоу с пагинацией, поиском и фильтрацией по жанрам */
	getShows(params: GetShowsParams): Promise<PaginatedResult<Show>>;
	/** Уникальные жанры полной выдачи поискового запроса */
	getGenres(params: GetGenresParams): Promise<string[]>;
	/** Добавить шоу в избранное */
	addFavorite(params: AddFavoriteParams): Promise<AddFavoriteResult>;
	/** Убрать шоу из избранного */
	deleteFavorite(params: DeleteFavoriteParams): Promise<DeleteFavoriteResult>;
	/** Список избранных шоу */
	getFavorites(): Promise<Show[]>;
	/** Количество избранных шоу */
	getFavoritesCount(): Promise<number>;
}

/**
 * Контракт авторизации. Сессия живёт на backend:
 * UI только просит войти/выйти и получает текущего пользователя.
 */
export interface AuthBackendApi {
	/** Вход по email; backend открывает сессию и возвращает её id */
	login(params: LoginParams): Promise<LoginResult>;
	/** Проверить сессию по id; при отказе — UNAUTHORIZED */
	restore(params: RestoreParams): Promise<User>;
	/** Выход: backend закрывает указанную сессию */
	logout(params: LogoutParams): Promise<void>;
}

export type BackendApi = ShowsBackendApi & AuthBackendApi;
