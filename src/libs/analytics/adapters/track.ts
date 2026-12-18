import type { AnalyticsAction } from "~/backend/contract/entities";

import { buildEvent } from "../core/build-event";
import { analyticsBuffer, resolveUserId } from "./analytics-runtime";

/** Зафиксировать действие пользователя: событие попадёт в ближайшую отправку */
export function track(
	action: AnalyticsAction,
	data?: Record<string, unknown>,
): void {
	try {
		const event = buildEvent({
			action,
			data,
			userId: resolveUserId(),
		});
		analyticsBuffer.push(event);
	} catch {
		// аналитика — побочный эффект и не должна ломать бизнес-поток
	}
}
