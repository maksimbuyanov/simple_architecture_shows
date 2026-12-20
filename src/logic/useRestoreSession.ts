import { useEffect, useRef } from "react";

import { confirmAnalyticsIdentity } from "../libs/analytics";
import { restoreSession } from "../tasks/restore-session";

export const useRestoreSession = () => {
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
