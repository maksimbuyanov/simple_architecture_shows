import { useEffect, useRef } from "react";

import { confirmAnalyticsIdentity } from "~/libs/analytics";
import { useFeatureFlags } from "~/logic/useFeatureFlags";
import { useUnauthorizedHandler } from "~/logic/useUnauthorizedHandler";
import { restoreSession } from "~/tasks/restore-session";

/** Сквозные сценарии приложения: сессия, 401 и фича-флаги */
export const usePresenter = () => {
	useUnauthorizedHandler();
	useFeatureFlags();

	const restoredRef = useRef(false);
	useEffect(() => {
		// StrictMode в dev вызывает эффект дважды — сессию восстанавливаем один раз
		if (restoredRef.current) {
			return;
		}
		restoredRef.current = true;
		void restoreSession()
			.catch(() => undefined)
			.finally(() => confirmAnalyticsIdentity());
	}, []);
};
