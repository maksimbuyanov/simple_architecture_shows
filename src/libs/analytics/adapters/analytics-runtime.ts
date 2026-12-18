import type { AnalyticsEvent } from "~/backend/contract/entities";
import { ANALYTICS_MAX_BATCH_SIZE } from "~/backend/contract/entities";
import { backendClient } from "~/libs/backend-client";

import { createEventBuffer } from "../core/event-buffer";
import { createFlusher } from "../core/flusher";

const MAX_BUFFER_SIZE = 1000;
const FLUSH_INTERVAL_MS = 3000;

let userResolver: () => string | null = () => null;
let identityReady = false;

/** Текущий id пользователя: email или null для анонима */
export const resolveUserId = (): string | null => userResolver();

export const setUserResolver = (resolver: () => string | null): void => {
	userResolver = resolver;
};

export const analyticsBuffer =
	createEventBuffer<AnalyticsEvent>(MAX_BUFFER_SIZE);

/**
 * Сессия восстановлена (или подтверждено, что пользователь — гость).
 * Накопленные до этого события получают актуальный userId, после чего
 * отправка разблокируется. Идемпотентно.
 */
export function confirmAnalyticsIdentity(): void {
	if (identityReady) {
		return;
	}
	const userId = resolveUserId();
	for (const event of analyticsBuffer.snapshot()) {
		event.userId = userId;
	}
	identityReady = true;
}

export const analyticsFlusher = createFlusher<AnalyticsEvent>({
	buffer: analyticsBuffer,
	intervalMs: FLUSH_INTERVAL_MS,
	send: async (events) => {
		if (!identityReady) {
			return "retry";
		}
		for (
			let offset = 0;
			offset < events.length;
			offset += ANALYTICS_MAX_BATCH_SIZE
		) {
			const chunk = events.slice(offset, offset + ANALYTICS_MAX_BATCH_SIZE);
			const result = await backendClient.trackEvents({ events: chunk });
			if (!result.ok) {
				return result.error.code === "BAD_REQUEST" ? "drop" : "retry";
			}
		}
		return "ok";
	},
});
