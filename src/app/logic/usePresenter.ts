import { useEffect } from "react";

import { useUnauthorizedHandler } from "~/logic/useUnauthorizedHandler";
import { restoreSession } from "~/tasks/restore-session";

/** Сквозные сценарии приложения: сессия и реакция на 401 */
export const usePresenter = () => {
	useUnauthorizedHandler();

	useEffect(() => {
		void restoreSession();
	}, []);
};
