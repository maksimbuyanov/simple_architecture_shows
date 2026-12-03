import "@mantine/notifications/styles.css";
import { notifications } from "@mantine/notifications";

import {
	notifyError,
	notifySuccess,
	type Notifier,
} from "../core/notification";

export { Notifications as NotificationsHost } from "@mantine/notifications";

const mantineNotifier: Notifier = ({ title, message, variant }) => {
	notifications.show(
		variant === "error"
			? { color: "red", title, message }
			: { title, message },
	);
};

/** Показать тост-ошибку (красный) */
export const showError = (title: string, message = "") =>
	notifyError(mantineNotifier, title, message);

/** Показать нейтральный тост об успехе */
export const showSuccess = (title: string, message = "") =>
	notifySuccess(mantineNotifier, title, message);
