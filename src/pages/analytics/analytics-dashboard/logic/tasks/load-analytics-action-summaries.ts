import { backendClient } from "~/libs/backend-client";
import type {
	AnalyticsActionSummary,
	BackendResult,
} from "~/libs/backend-client/types";

/** Агрегаты по типам действий для мини-дашборда */
export function loadAnalyticsActionSummaries(): Promise<
	BackendResult<AnalyticsActionSummary[]>
> {
	return backendClient.getAnalyticsActionSummaries();
}
