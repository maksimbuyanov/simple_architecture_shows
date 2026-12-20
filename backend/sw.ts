import { broadcastToClients, type SwClients } from "./broadcast";
import { FEATURE_FLAG_MESSAGE_TYPE } from "./contract/feature-flags";
import type { BackendRequest } from "./contract/messages";
import { BackendCommands } from "./contract/messages";
import { createRouter } from "./router/router";
import {
	getAnalyticsActionSummaries,
	listAnalyticsEvents,
	listAnalyticsUsers,
	queryAnalyticsEvents,
	trackEvents,
} from "./service/analytics-service";
import { login, logout, restore } from "./service/auth-service";
import {
	addFavorite,
	deleteFavorite,
	getFavorites,
} from "./service/favorites-service";
import {
	getFlagSettings,
	listFlags,
	setFlag,
} from "./service/feature-flags-service";
import { getGenres, getShows } from "./service/shows-service";

/**
 * Точка входа Service Worker — «локальный backend».
 * Собирается отдельным бандлом (vite.sw.config.ts → public/sw.js),
 * регистрируется страницей как module worker.
 */

// В lib "DOM" нет типов ServiceWorkerGlobalScope — описываем нужный минимум
interface SwExtendableEvent extends Event {
	waitUntil(promise: Promise<unknown>): void;
}

interface SwMessageEvent extends SwExtendableEvent {
	data: BackendRequest;
	source: { postMessage(response: unknown): void } | null;
	ports: ReadonlyArray<{ postMessage(response: unknown): void }>;
}

interface SwGlobalScope {
	skipWaiting(): Promise<void>;
	clients: SwClients & { claim(): Promise<void> };
	addEventListener(
		type: "install" | "activate",
		listener: (event: SwExtendableEvent) => void,
	): void;
	addEventListener(
		type: "message",
		listener: (event: SwMessageEvent) => void,
	): void;
}

const sw = self as unknown as SwGlobalScope;

const router = createRouter({
	[BackendCommands.getShows]: getShows,
	[BackendCommands.getGenres]: getGenres,
	[BackendCommands.addFavorite]: addFavorite,
	[BackendCommands.deleteFavorite]: deleteFavorite,
	[BackendCommands.getFavorites]: getFavorites,
	[BackendCommands.login]: login,
	[BackendCommands.logout]: logout,
	[BackendCommands.restore]: restore,
	[BackendCommands.getFlags]: listFlags,
	[BackendCommands.getFlagSettings]: getFlagSettings,
	[BackendCommands.setFlag]: async (params) => {
		const setting = await setFlag(params);
		await broadcastToClients(sw.clients, {
			type: FEATURE_FLAG_MESSAGE_TYPE,
			name: params.name,
			value: setting.values[params.group],
			group: params.group,
		});
		return setting;
	},
	[BackendCommands.trackEvents]: trackEvents,
	[BackendCommands.listAnalyticsUsers]: listAnalyticsUsers,
	[BackendCommands.listAnalyticsEvents]: listAnalyticsEvents,
	[BackendCommands.queryAnalyticsEvents]: queryAnalyticsEvents,
	[BackendCommands.getAnalyticsActionSummaries]: getAnalyticsActionSummaries,
});

sw.addEventListener("install", (event) => {
	event.waitUntil(sw.skipWaiting());
});

sw.addEventListener("activate", (event) => {
	event.waitUntil(sw.clients.claim());
});

sw.addEventListener("message", (event) => {
	const request = event.data;
	if (!request || typeof request.id !== "string" || !request.command) {
		return;
	}
	event.waitUntil(router.dispatch(request).then(respondTo(event)));
});

/** Ответ — через MessagePort, если страница его передала, иначе отправителю */
function respondTo(event: SwMessageEvent) {
	return (response: unknown) => {
		const target = event.ports[0] ?? event.source;
		target?.postMessage(response);
	};
}
