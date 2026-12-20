import { useEffect, useRef } from "react";

import { track } from "../libs/analytics";

/**
 * Отметить открытие страницы. Ref не даёт StrictMode в dev задвоить событие:
 * при настоящем remount компонента ref создаётся заново.
 */
export const usePageView = (path: string, title?: string): void => {
	const trackedRef = useRef(false);

	useEffect(() => {
		if (trackedRef.current) {
			return;
		}
		trackedRef.current = true;
		track("pageView", title ? { path, title } : { path });
	}, [path, title]);
};
