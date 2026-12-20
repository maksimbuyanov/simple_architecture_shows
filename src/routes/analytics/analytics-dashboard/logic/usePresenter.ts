import { useEffect, useMemo, useState } from "react";

import type { AnalyticsActionSummary } from "~/libs/backend-client/types";
import { showError } from "~/libs/notifications";

import type { MainActionDashboardRow } from "../types";
import { loadAnalyticsActionSummaries } from "./tasks/load-analytics-action-summaries";
import { toDashboardRows } from "./utils/toDashboardRows";

export const usePresenter = () => {
	const [summaries, setSummaries] = useState<AnalyticsActionSummary[]>([]);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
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
	}, []);

	const rows: MainActionDashboardRow[] = useMemo(
		() => toDashboardRows(summaries),
		[summaries],
	);

	return { loading, rows };
};
