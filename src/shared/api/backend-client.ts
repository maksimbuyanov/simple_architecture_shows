import type {
	GetGenresParams,
	GetShowsParams,
	PaginatedResult,
	Show,
} from "~/backend/contract/entities";
import type {
	BackendCommand,
	BackendRequest,
	BackendResponse,
	CommandPayloadMap,
} from "~/backend/contract/messages";
import { BackendCommands } from "~/backend/contract/messages";

/**
 * Адаптер транспорта: реализует контракт «серверного слоя» для UI.
 * Сейчас ходит в Service Worker через postMessage;
 * переход на настоящий backend — замена call() на fetch(), сигнатуры не меняются.
 */

/** Результат вызова: данные или явная ошибка — без исключений наружу */
export type BackendResult<T> =
	| { ok: true; data: T }
	| { ok: false; error: string };

/**
 * Ключ chaos-настройки в localStorage: если там целое число N ≥ 1,
 * backend искусственно роняет каждый N-й запрос. Ключа нет — ошибок нет.
 */
export const FAIL_EVERY_KEY = "backend.failEvery";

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

		return response.ok
			? { ok: true, data: response.data }
			: { ok: false, error: response.error.message };
	} catch (error) {
		return {
			ok: false,
			error: error instanceof Error ? error.message : String(error),
		};
	}
}

export const backendClient = {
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
	getFavoritesCount: (): Promise<BackendResult<number>> =>
		call(BackendCommands.getFavoritesCount, undefined),
};
