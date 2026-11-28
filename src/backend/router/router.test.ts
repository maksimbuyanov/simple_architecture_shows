import { describe, expect, it, vi } from "vitest";

import { BackendError } from "../contract/errors";
import type { BackendRequest, CommandPayloadMap } from "../contract/messages";
import { createRouter, type RouterHandlers } from "./router";

function makeHandlers(): RouterHandlers {
	return {
		"shows.list": vi.fn(async () => ({
			items: [],
			page: 1,
			pageSize: 20,
			totalItems: 0,
			totalPages: 1,
			hasNext: false,
			hasPrev: false,
		})),
		"genres.list": vi.fn(async () => []),
		"favorites.add": vi.fn(async () => ({ favoritesCount: 1 })),
		"favorites.delete": vi.fn(async () => ({ favoritesCount: 0 })),
		"favorites.list": vi.fn(async () => []),
		"favorites.count": vi.fn(async () => 5),
		"auth.login": vi.fn(async () => ({
			user: { email: "user@example.com" },
			sessionId: "session-1",
		})),
		"auth.restore": vi.fn(async () => ({ email: "user@example.com" })),
		"auth.logout": vi.fn(async () => null),
	};
}

describe("router — диспетчер команд", () => {
	it("маршрутизирует команду в обработчик и возвращает ok-ответ", async () => {
		const handlers = makeHandlers();
		const router = createRouter(handlers);
		const request: BackendRequest<"favorites.count"> = {
			id: "req-1",
			command: "favorites.count",
		};

		const response = await router.dispatch(request);

		expect(handlers["favorites.count"]).toHaveBeenCalledWith(undefined);
		expect(response).toEqual({
			id: "req-1",
			command: "favorites.count",
			ok: true,
			data: 5,
		});
	});

	it("передаёт параметры в обработчик", async () => {
		const handlers = makeHandlers();
		const router = createRouter(handlers);
		const params: CommandPayloadMap["shows.list"]["params"] = {
			query: "dark",
			page: 2,
		};

		await router.dispatch({ id: "req-2", command: "shows.list", params });

		expect(handlers["shows.list"]).toHaveBeenCalledWith(params);
	});

	it("на неизвестную команду отвечает UNKNOWN_COMMAND", async () => {
		const router = createRouter(makeHandlers());

		const response = await router.dispatch({
			id: "req-3",
			command: "shows.boom" as never,
		});

		expect(response).toMatchObject({
			id: "req-3",
			ok: false,
			error: { code: "UNKNOWN_COMMAND" },
		});
	});

	it("сохраняет код BackendError вместо INTERNAL", async () => {
		const handlers = makeHandlers();
		vi.mocked(handlers["favorites.list"]).mockRejectedValue(
			new BackendError("UNAUTHORIZED", "Требуется авторизация"),
		);
		const router = createRouter(handlers);

		const response = await router.dispatch({
			id: "req-auth",
			command: "favorites.list",
		});

		expect(response).toEqual({
			id: "req-auth",
			command: "favorites.list",
			ok: false,
			error: {
				code: "UNAUTHORIZED",
				message: "Требуется авторизация",
			},
		});
	});

	it("ошибку обработчика заворачивает в INTERNAL", async () => {
		const handlers = makeHandlers();
		vi.mocked(handlers["favorites.list"]).mockRejectedValue(
			new Error("IndexedDB is dead"),
		);
		const router = createRouter(handlers);

		const response = await router.dispatch({
			id: "req-4",
			command: "favorites.list",
		});

		expect(response).toEqual({
			id: "req-4",
			command: "favorites.list",
			ok: false,
			error: { code: "INTERNAL", message: "IndexedDB is dead" },
		});
	});

	it("chaos-режим: роняет каждый N-й запрос при meta.failEvery", async () => {
		const handlers = makeHandlers();
		const router = createRouter(handlers);
		const meta = { failEvery: 3 };

		const first = await router.dispatch({
			id: "c-1",
			command: "favorites.count",
			meta,
		});
		const second = await router.dispatch({
			id: "c-2",
			command: "favorites.count",
			meta,
		});
		const third = await router.dispatch({
			id: "c-3",
			command: "favorites.count",
			meta,
		});

		expect(first.ok).toBe(true);
		expect(second.ok).toBe(true);
		expect(third).toMatchObject({
			ok: false,
			error: { code: "INTERNAL" },
		});
		expect(handlers["favorites.count"]).toHaveBeenCalledTimes(2);
	});

	it("без meta.failEvery запросы не падают", async () => {
		const handlers = makeHandlers();
		const router = createRouter(handlers);

		for (let index = 0; index < 5; index += 1) {
			const response = await router.dispatch({
				id: `n-${index}`,
				command: "favorites.count",
			});
			expect(response.ok).toBe(true);
		}
	});
});
