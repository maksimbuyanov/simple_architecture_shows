import { useEffect } from "react";

import { useFeatureFlags } from "~/logic/useFeatureFlags";
import { useUnauthorizedHandler } from "~/logic/useUnauthorizedHandler";
import { restoreSession } from "~/tasks/restore-session";

/** Сквозные сценарии приложения: сессия, 401 и фича-флаги */
export const usePresenter = () => {
	useUnauthorizedHandler();
	useFeatureFlags();

	useEffect(() => {
		void restoreSession();
	}, []);
};
