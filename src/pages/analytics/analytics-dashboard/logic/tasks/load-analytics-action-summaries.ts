import type { AnalyticsActionSummary } from "~/backend/contract/entities";
import { type BackendResult, backendClient } from "~/libs/backend-client";

/** Агрегаты по типам действий для мини-дашборда */
export function loadAnalyticsActionSummaries(): Promise<
	BackendResult<AnalyticsActionSummary[]>
> {
	return backendClient.getAnalyticsActionSummaries();
}
