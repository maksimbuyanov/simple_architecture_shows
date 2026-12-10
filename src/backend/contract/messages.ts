import type {
	AddFavoriteParams,
	DeleteFavoriteParams,
	FeatureFlag,
	FeatureFlagSetting,
	GetGenresParams,
	GetShowsParams,
	LoginParams,
	LoginResult,
	LogoutParams,
	PaginatedResult,
	RestoreParams,
	SetFeatureFlagParams,
	Show,
	User,
} from "./entities";
import type { BackendErrorCode } from "./errors";

/**
 * Конверт обмена страницы с Service Worker.
 * Форма повторяет обычный HTTP запрос/ответ (команда + параметры → результат),
 * чтобы переход на fetch к backend был заменой транспорта, а не архитектуры.
 */

export const BackendCommands = {
	getShows: "shows.list",
	getGenres: "genres.list",
	addFavorite: "favorites.add",
	deleteFavorite: "favorites.delete",
	getFavorites: "favorites.list",
	login: "auth.login",
	logout: "auth.logout",
	restore: "auth.restore",
	getFlags: "flags.list",
	getFlagSettings: "flags.settings",
	setFlag: "flags.set",
} as const;

export type BackendCommand =
	(typeof BackendCommands)[keyof typeof BackendCommands];

export interface CommandPayloadMap {
	"shows.list": { params: GetShowsParams; result: PaginatedResult<Show> };
	"genres.list": { params: GetGenresParams; result: string[] };
	"favorites.add": { params: AddFavoriteParams; result: null };
	"favorites.delete": { params: DeleteFavoriteParams; result: null };
	"favorites.list": { params: undefined; result: Show[] };
	"auth.login": { params: LoginParams; result: LoginResult };
	"auth.logout": { params: LogoutParams; result: null };
	"auth.restore": { params: RestoreParams; result: User };
	"flags.list": { params: undefined; result: FeatureFlag[] };
	"flags.settings": { params: undefined; result: FeatureFlagSetting[] };
	"flags.set": { params: SetFeatureFlagParams; result: FeatureFlagSetting };
}

export interface BackendRequestMeta {
	/**
	 * Chaos-режим: искусственно ронять каждый N-й запрос.
	 * Источник — localStorage на странице (SW сам localStorage не видит),
	 * клиент прикладывает значение к каждому запросу.
	 */
	failEvery?: number;
}

export interface BackendRequest<C extends BackendCommand = BackendCommand> {
	/** Корреляционный id запроса (как у HTTP-запроса) */
	id: string;
	command: C;
	params?: CommandPayloadMap[C]["params"];
	meta?: BackendRequestMeta;
}

export interface BackendErrorBody {
	code: BackendErrorCode;
	message: string;
}

export interface ErrorResponse<C extends BackendCommand = BackendCommand> {
	id: string;
	command: C;
	ok: false;
	error: BackendErrorBody;
	data?: never;
}

export interface SuccessResponse<C extends BackendCommand = BackendCommand> {
	id: string;
	command: C;
	ok: true;
	data: CommandPayloadMap[C]["result"];
	error?: never;
}

export type BackendResponse<C extends BackendCommand = BackendCommand> =
	| SuccessResponse<C>
	| ErrorResponse<C>;
