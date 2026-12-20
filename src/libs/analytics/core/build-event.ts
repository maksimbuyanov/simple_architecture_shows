import type {
	AnalyticsAction,
	AnalyticsEvent,
} from "~/libs/backend-client/types";

import { getTabIdentity } from "./tab-identity";

export interface BuildEventParams {
	action: AnalyticsAction;
	data?: Record<string, unknown>;
	userId: string | null;
}

/** Собирает событие: идентификаторы вкладки, время и тип действия */
export function buildEvent(params: BuildEventParams): AnalyticsEvent {
	const identity = getTabIdentity();
	return {
		id: crypto.randomUUID(),
		userId: params.userId,
		browserId: identity.browserId,
		tabId: identity.tabId,
		tabVersion: identity.tabVersion,
		occurredAt: Date.now(),
		action: params.action,
		...(params.data ? { data: params.data } : {}),
	};
}
