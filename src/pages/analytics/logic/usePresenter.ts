import { useState } from "react";

import { useIsAdmin } from "~/logic/useIsAdmin";
import { usePageView } from "~/logic/usePageView";

import type { AnalyticsPageMode } from "./types";
import { useAnalyticsDashboard } from "./useAnalyticsDashboard";
import { useAnalyticsUsers } from "./useAnalyticsUsers";
import { useEventsBrowser } from "./useEventsBrowser";
import { useUsersHistory } from "./useUsersHistory";

export const usePresenter = () => {
	usePageView("/analytics", "Аналитика");
	const canView = useIsAdmin();
	const { users, loadingUsers } = useAnalyticsUsers(canView);
	const [mode, setMode] = useState<AnalyticsPageMode>("users");
	const usersHistory = useUsersHistory(users);
	const dashboard = useAnalyticsDashboard(canView);
	const eventsBrowser = useEventsBrowser(mode === "events", users);

	return {
		canView,
		mode,
		onShowUsers: () => setMode("users"),
		onShowEvents: () => setMode("events"),
		loadingUsers,
		usersHistory,
		dashboard,
		eventsBrowser,
	};
};
