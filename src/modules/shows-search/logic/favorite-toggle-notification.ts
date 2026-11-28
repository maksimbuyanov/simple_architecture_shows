import { notifications } from "@mantine/notifications";

import type { ToggleFavoriteResult } from "../tasks/toggle-favorite";

const MESSAGES = {
	add: {
		success: "Добавлено в избранное",
		failure: "Не удалось добавить в «Избранное»",
	},
	remove: {
		success: "Удалено из избранного",
		failure: "Не удалось удалить из «Избранного»",
	},
} as const;

/** UI-реакция на результат task: тосты — забота презентера, не бизнес-слоя */
export const notifyFavoriteToggle = (result: ToggleFavoriteResult) => {
	if (result.ok) {
		notifications.show({
			title: MESSAGES[result.action].success,
			message: "",
		});
		return;
	}

	notifications.show({
		color: "red",
		title: MESSAGES[result.action].failure,
		message: result.error.message,
	});
};
