import "@mantine/notifications/styles.css";
import { notifications } from "@mantine/notifications";

import { track } from "~/libs/analytics";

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

/** Показать тост-ошибку (красный) и зафиксировать, что пользователь её увидел */
export const showError = (title: string, message = "") => {
	notifyError(mantineNotifier, title, message);
	track("errorShown", { title, message });
};

/** Показать нейтральный тост об успехе */
export const showSuccess = (title: string, message = "") =>
	notifySuccess(mantineNotifier, title, message);
