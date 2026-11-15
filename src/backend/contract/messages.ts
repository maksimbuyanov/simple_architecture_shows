import type {
	AddFavoriteParams,
	AddFavoriteResult,
	DeleteFavoriteParams,
	DeleteFavoriteResult,
	GetShowsParams,
	PaginatedResult,
	Show,
} from "./entities";

/**
 * Конверт обмена страницы с Service Worker.
 * Форма повторяет обычный HTTP запрос/ответ (команда + параметры → результат),
 * чтобы переход на fetch к backend был заменой транспорта, а не архитектуры.
 */

export const BackendCommands = {
	getShows: "shows.list",
	addFavorite: "favorites.add",
	deleteFavorite: "favorites.delete",
	getFavorites: "favorites.list",
	getFavoritesCount: "favorites.count",
} as const;

export type BackendCommand =
	(typeof BackendCommands)[keyof typeof BackendCommands];

export interface CommandPayloadMap {
	"shows.list": { params: GetShowsParams; result: PaginatedResult<Show> };
	"favorites.add": { params: AddFavoriteParams; result: AddFavoriteResult };
	"favorites.delete": {
		params: DeleteFavoriteParams;
		result: DeleteFavoriteResult;
	};
	"favorites.list": { params: undefined; result: Show[] };
	"favorites.count": { params: undefined; result: number };
}

export interface BackendRequest<C extends BackendCommand = BackendCommand> {
	/** Корреляционный id запроса (как у HTTP-запроса) */
	id: string;
	command: C;
	params?: CommandPayloadMap[C]["params"];
}

export interface BackendErrorBody {
	code: "UNKNOWN_COMMAND" | "BAD_REQUEST" | "INTERNAL";
	message: string;
}

export type BackendResponse<C extends BackendCommand = BackendCommand> =
	| { id: string; command: C; ok: true; data: CommandPayloadMap[C]["result"] }
	| { id: string; command: C; ok: false; error: BackendErrorBody };
