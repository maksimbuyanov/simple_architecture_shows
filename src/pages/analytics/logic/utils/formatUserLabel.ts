import type { AnalyticsUserSummary } from "~/backend/contract/entities";

/** Подпись пользователя: email или короткий id анонима */
export function formatUserLabel(user: AnalyticsUserSummary): string {
	if (user.kind === "authenticated") {
		return user.email ?? "Пользователь";
	}
	return `Аноним · ${(user.browserId ?? "").slice(0, 8)}`;
}
