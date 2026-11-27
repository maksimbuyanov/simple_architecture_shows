import { describe, expect, it, vi } from "vitest";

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
});
