import type {
	AnalyticsActionSummary,
	AnalyticsEvent,
	AnalyticsUserSummary,
	FeatureFlag,
	FeatureFlagSetting,
	GetGenresParams,
	GetShowsParams,
	GetUserEventsParams,
	LoginParams,
	LoginResult,
	LogoutParams,
	PaginatedResult,
	QueryAnalyticsEventsParams,
	RestoreParams,
	SetFeatureFlagParams,
	Show,
	TrackEventsParams,
	User,
} from "../../../../backend/contract/entities";
import type {
	BackendCommand,
	BackendRequest,
	BackendResponse,
	CommandPayloadMap,
} from "../../../../backend/contract/messages";
import { BackendCommands } from "../../../../backend/contract/messages";
import { ApiError, AuthError } from "../core/errors";
import { subscribeToServerMessages } from "../core/server-messages";
import { type BackendResult, notifyUnauthorized } from "../core/transport";

/**
 * Адаптер транспорта: реализует контракт «серверного слоя» для UI.
 * Сейчас ходит в Service Worker через postMessage;
 * переход на настоящий backend — замена call() на fetch(), сигнатуры не меняются.
 */

/**
 * Ключ chaos-настройки в localStorage: если там целое число N ≥ 1,
 * backend искусственно роняет каждый N-й запрос. Ключа нет — ошибок нет.
 */
export const FAIL_EVERY_KEY = "backend.failEvery";

/** Команды, отказ которых не должен запускать общий обработчик 401 */
const UNAUTHORIZED_EXEMPT_COMMANDS = new Set<string>([
	BackendCommands.trackEvents,
]);

function readFailEvery(): number | undefined {
	const raw = localStorage.getItem(FAIL_EVERY_KEY);
	if (raw === null) {
		return undefined;
	}
	const value = Number(raw);
	return Number.isInteger(value) && value >= 1 ? value : undefined;
}

async function getWorker(): Promise<ServiceWorker> {
	if (!("serviceWorker" in navigator)) {
		throw new Error("Service Worker не поддерживается браузером");
	}
	if (navigator.serviceWorker.controller) {
		return navigator.serviceWorker.controller;
	}
	const registration = await navigator.serviceWorker.ready;
	if (registration.active) {
		return registration.active;
	}
	return new Promise((resolve, reject) => {
		navigator.serviceWorker.addEventListener(
			"controllerchange",
			() => {
				if (navigator.serviceWorker.controller) {
					resolve(navigator.serviceWorker.controller);
				} else {
					reject(new Error("Service Worker недоступен"));
				}
			},
			{ once: true },
		);
	});
}

async function call<C extends BackendCommand>(
	command: C,
	params: CommandPayloadMap[C]["params"],
): Promise<BackendResult<CommandPayloadMap[C]["result"]>> {
	try {
		const worker = await getWorker();
		const request: BackendRequest<C> = {
			id: crypto.randomUUID(),
			command,
			params,
			meta: { failEvery: readFailEvery() },
		};
		const response = await new Promise<BackendResponse<C>>((resolve) => {
			const channel = new MessageChannel();
			channel.port1.onmessage = (event: MessageEvent<BackendResponse<C>>) =>
				resolve(event.data);
			worker.postMessage(request, [channel.port2]);
		});

		if (response.ok) {
			return { ok: true, data: response.data };
		}

		const error =
			response.error.code === "UNAUTHORIZED"
				? new AuthError(response.error.message)
				: new ApiError(response.error.message, response.error.code);

		if (
			response.error.code === "UNAUTHORIZED" &&
			!command.startsWith("auth.") &&
			!UNAUTHORIZED_EXEMPT_COMMANDS.has(command)
		) {
			notifyUnauthorized();
		}

		return { ok: false, error };
	} catch (error) {
		return {
			ok: false,
			error: new ApiError(
				error instanceof Error ? error.message : String(error),
			),
		};
	}
}

export const backendClient = {
	onMessage: (listener: (message: unknown) => void): (() => void) =>
		subscribeToServerMessages(listener),
	getShows: (
		params: GetShowsParams,
	): Promise<BackendResult<PaginatedResult<Show>>> =>
		call(BackendCommands.getShows, params),
	getGenres: (params: GetGenresParams): Promise<BackendResult<string[]>> =>
		call(BackendCommands.getGenres, params),
	addFavorite: (id: number) => call(BackendCommands.addFavorite, { id }),
	deleteFavorite: (id: number) => call(BackendCommands.deleteFavorite, { id }),
	getFavorites: (): Promise<BackendResult<Show[]>> =>
		call(BackendCommands.getFavorites, undefined),
	login: (params: LoginParams): Promise<BackendResult<LoginResult>> =>
		call(BackendCommands.login, params),
	restore: (params: RestoreParams): Promise<BackendResult<User>> =>
		call(BackendCommands.restore, params),
	logout: (params: LogoutParams): Promise<BackendResult<null>> =>
		call(BackendCommands.logout, params),
	getFlags: (): Promise<BackendResult<FeatureFlag[]>> =>
		call(BackendCommands.getFlags, undefined),
	getFlagSettings: (): Promise<BackendResult<FeatureFlagSetting[]>> =>
		call(BackendCommands.getFlagSettings, undefined),
	setFlag: (
		params: SetFeatureFlagParams,
	): Promise<BackendResult<FeatureFlagSetting>> =>
		call(BackendCommands.setFlag, params),
	trackEvents: (params: TrackEventsParams): Promise<BackendResult<null>> =>
		call(BackendCommands.trackEvents, params),
	listAnalyticsUsers: (): Promise<BackendResult<AnalyticsUserSummary[]>> =>
		call(BackendCommands.listAnalyticsUsers, undefined),
	listAnalyticsEvents: (
		params: GetUserEventsParams,
	): Promise<BackendResult<AnalyticsEvent[]>> =>
		call(BackendCommands.listAnalyticsEvents, params),
	queryAnalyticsEvents: (
		params: QueryAnalyticsEventsParams,
	): Promise<BackendResult<AnalyticsEvent[]>> =>
		call(BackendCommands.queryAnalyticsEvents, params),
	getAnalyticsActionSummaries: (): Promise<
		BackendResult<AnalyticsActionSummary[]>
	> => call(BackendCommands.getAnalyticsActionSummaries, undefined),
};
