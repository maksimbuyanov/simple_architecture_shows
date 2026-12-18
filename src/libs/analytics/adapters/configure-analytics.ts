import { analyticsFlusher, setUserResolver } from "./analytics-runtime";
import { installGlobalErrorTracking } from "./install-global-error-tracking";

export interface ConfigureAnalyticsOptions {
	/** Как узнать текущего пользователя (email или null для анонима) */
	getUser: () => string | null;
}

let configured = false;

/** Настройка модуля: резолвер пользователя и запуск фоновой отправки */
export function configureAnalytics(options: ConfigureAnalyticsOptions): void {
	setUserResolver(options.getUser);
	if (configured) {
		return;
	}
	configured = true;
	analyticsFlusher.start();
	attachLifecycleFlush();
	installGlobalErrorTracking();
}

/** На закрытие/скрытие вкладки отправляем накопленное (best-effort) */
function attachLifecycleFlush(): void {
	if (typeof window === "undefined") {
		return;
	}
	window.addEventListener("pagehide", () => {
		void analyticsFlusher.flush();
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") {
			void analyticsFlusher.flush();
		}
	});
}
