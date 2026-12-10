import { showError, showSuccess } from "~/libs/notifications";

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
		showSuccess(MESSAGES[result.action].success);
		return;
	}

	showError(MESSAGES[result.action].failure, result.error.message);
};
