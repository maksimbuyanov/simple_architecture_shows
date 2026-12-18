import type { AnalyticsEvent } from "~/backend/contract/entities";
import { backendClient } from "~/libs/backend-client";

import { createEventBuffer } from "../core/event-buffer";
import { createFlusher } from "../core/flusher";

const MAX_BUFFER_SIZE = 1000;
const FLUSH_INTERVAL_MS = 3000;

let userResolver: () => string | null = () => null;

/** Текущий id пользователя: email или null для анонима */
export const resolveUserId = (): string | null => userResolver();

export const setUserResolver = (resolver: () => string | null): void => {
	userResolver = resolver;
};

export const analyticsBuffer =
	createEventBuffer<AnalyticsEvent>(MAX_BUFFER_SIZE);

export const analyticsFlusher = createFlusher<AnalyticsEvent>({
	buffer: analyticsBuffer,
	intervalMs: FLUSH_INTERVAL_MS,
	send: async (events) => {
		const result = await backendClient.trackEvents({ events });
		return result.ok;
	},
});
