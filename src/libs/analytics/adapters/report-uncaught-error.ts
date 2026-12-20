import { describeError } from "../core/describe-error";
import { track } from "./track";

/** Сообщить о необработанной ошибке из внешнего перехватчика (например, React) */
export function reportUncaughtError(error: unknown, source: string): void {
	track("uncaughtError", {
		source,
		message: describeError(error),
	});
}
