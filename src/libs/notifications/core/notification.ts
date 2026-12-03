export type NotificationVariant = "error" | "success";

export type NotificationOptions = {
	title: string;
	message: string;
	variant: NotificationVariant;
};

/** Порт: куда отдавать уведомление. Реализуется адаптером под конкретный UI. */
export type Notifier = (options: NotificationOptions) => void;

export const notifyError = (notifier: Notifier, title: string, message = "") =>
	notifier({ title, message, variant: "error" });

export const notifySuccess = (notifier: Notifier, title: string, message = "") =>
	notifier({ title, message, variant: "success" });
