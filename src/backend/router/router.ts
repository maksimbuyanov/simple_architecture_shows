import type {
	BackendCommand,
	BackendRequest,
	BackendResponse,
	CommandPayloadMap,
} from "~/backend/contract/messages";

/**
 * Роутер команд — аналог HTTP-роутера на настоящем backend:
 * знает, какие операции существуют, и передаёт их в бизнес-логику.
 */

type Handler<C extends BackendCommand> = (
	params: CommandPayloadMap[C]["params"],
) => Promise<CommandPayloadMap[C]["result"]>;

export type RouterHandlers = {
	[C in BackendCommand]: Handler<C>;
};

export function createRouter(handlers: RouterHandlers) {
	async function dispatch(request: BackendRequest): Promise<BackendResponse> {
		const handler = handlers[request.command] as
			| ((params: unknown) => Promise<unknown>)
			| undefined;

		if (!handler) {
			return {
				id: request.id,
				command: request.command,
				ok: false,
				error: {
					code: "UNKNOWN_COMMAND",
					message: `Unknown command: ${request.command}`,
				},
			};
		}

		try {
			const data = await handler(request.params);
			return {
				id: request.id,
				command: request.command,
				ok: true,
				data,
			} as BackendResponse;
		} catch (error) {
			return {
				id: request.id,
				command: request.command,
				ok: false,
				error: {
					code: "INTERNAL",
					message: error instanceof Error ? error.message : String(error),
				},
			};
		}
	}

	return { dispatch };
}
