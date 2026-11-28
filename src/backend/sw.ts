import type { BackendRequest } from "./contract/messages";
import { BackendCommands } from "./contract/messages";
import { createRouter } from "./router/router";
import { login, logout, restore } from "./service/auth-service";
import {
	addFavorite,
	deleteFavorite,
	getFavorites,
	getFavoritesCount,
} from "./service/favorites-service";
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
	clients: { claim(): Promise<void> };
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
	[BackendCommands.getFavoritesCount]: getFavoritesCount,
	[BackendCommands.login]: login,
	[BackendCommands.logout]: logout,
	[BackendCommands.restore]: restore,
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
