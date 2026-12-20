import type {
	AddFavoriteParams,
	AnalyticsActionSummary,
	AnalyticsEvent,
	AnalyticsUserSummary,
	DeleteFavoriteParams,
	GetGenresParams,
	GetShowsParams,
	GetUserEventsParams,
	LoginParams,
	LoginResult,
	LogoutParams,
	PaginatedResult,
	QueryAnalyticsEventsParams,
	RestoreParams,
	Show,
	TrackEventsParams,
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
	addFavorite(params: AddFavoriteParams): Promise<void>;
	/** Убрать шоу из избранного */
	deleteFavorite(params: DeleteFavoriteParams): Promise<void>;
	/** Список избранных шоу */
	getFavorites(): Promise<Show[]>;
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

/**
 * Контракт аналитики. Сбор событий анонимен, а чтение истории —
 * только администратору (проверяется на backend).
 */
export interface AnalyticsBackendApi {
	trackEvents(params: TrackEventsParams): Promise<void>;
	listAnalyticsUsers(): Promise<AnalyticsUserSummary[]>;
	listAnalyticsEvents(params: GetUserEventsParams): Promise<AnalyticsEvent[]>;
	/** Общий список событий с фильтрами по действию, пользователю, браузеру, вкладке, дате */
	queryAnalyticsEvents(
		params: QueryAnalyticsEventsParams,
	): Promise<AnalyticsEvent[]>;
	/** Агрегаты по типам действий для мини-дашборда */
	getAnalyticsActionSummaries(): Promise<AnalyticsActionSummary[]>;
}
