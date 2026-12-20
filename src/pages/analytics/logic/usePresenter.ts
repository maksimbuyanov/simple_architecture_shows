import { useState } from "react";

import { useIsAdmin } from "~/logic/useIsAdmin";
import { usePageView } from "~/logic/usePageView";

import type { AnalyticsPageMode } from "../utils/types";

/** Композиция страницы аналитики: доступ и переключение вкладок */
export const usePresenter = () => {
	usePageView("/analytics", "Аналитика");
	const canView = useIsAdmin();
	const [mode, setMode] = useState<AnalyticsPageMode>("users");

	return {
		canView,
		mode,
		onShowUsers: () => setMode("users"),
		onShowEvents: () => setMode("events"),
	};
};
