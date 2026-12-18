import { describeError } from "../core/describe-error";
import { track } from "./track";

/**
 * Глобальный перехватчик: необработанные ошибки окна и отклонённые промисы.
 * Ошибки рендера React приходят отдельно через createRoot onUncaughtError.
 */
export function installGlobalErrorTracking(): void {
	if (typeof window === "undefined") {
		return;
	}
	window.addEventListener("error", (event) => {
		if (!event.error && !event.message) {
			return;
		}
		track("uncaughtError", {
			source: "window",
			message: event.message || describeError(event.error),
		});
	});
	window.addEventListener("unhandledrejection", (event) => {
		track("uncaughtError", {
			source: "promise",
			message: describeError(event.reason),
		});
	});
}
