import { useEffect, useMemo, useState } from "react";

import type { AnalyticsActionSummary } from "~/backend/contract/entities";
import { showError } from "~/libs/notifications";

import { loadAnalyticsActionSummaries } from "./tasks/load-analytics-action-summaries";
import { MAIN_ACTIONS, type MainActionDashboardRow } from "./types";
import { formatActionLabel } from "./utils/formatActionLabel";

export const useAnalyticsDashboard = (canView: boolean) => {
	const [summaries, setSummaries] = useState<AnalyticsActionSummary[]>([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!canView) {
			setSummaries([]);
			return;
		}
		let cancelled = false;
		setLoading(true);
		void loadAnalyticsActionSummaries()
			.then((result) => {
				if (cancelled) {
					return;
				}
				if (!result.ok) {
					showError("Не удалось загрузить сводку", result.error.message);
					return;
				}
				setSummaries(result.data);
			})
			.finally(() => {
				if (!cancelled) {
					setLoading(false);
				}
			});
		return () => {
			cancelled = true;
		};
	}, [canView]);

	const rows = useMemo<MainActionDashboardRow[]>(
		() =>
			MAIN_ACTIONS.map((action) => {
				const summary = summaries.find((item) => item.action === action);
				return {
					action,
					label: formatActionLabel(action),
					last24h: summary?.last24h ?? 0,
					weeklyDailyAverage: summary?.weeklyDailyAverage ?? 0,
				};
			}),
		[summaries],
	);

	return { loading, rows };
};
