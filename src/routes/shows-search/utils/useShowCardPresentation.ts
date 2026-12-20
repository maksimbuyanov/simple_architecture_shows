import { useState } from "react";

import type { Show } from "~/libs/backend-client/types";
import { userStorage } from "~/features/session";

import { favoriteStorage } from "../storages/favorites";
import { toggleFavorite } from "../tasks/toggle-favorite";
import { formatPremiereYear } from "./formatPremiereYear";
import { notifyFavoriteToggle } from "./notifyFavoriteToggle";
import { stripHtml } from "./stripHtml";
import { useFavoritesOptimistic } from "./useFavoritesOptimistic";
import { useShowCardVariant } from "./useShowCardVariant";

/** Общие данные и переключение избранного для карточки шоу */
export const useShowCardPresentation = (show: Show) => {
	const variant = useShowCardVariant();
	const canToggleFavorite = Boolean(userStorage.useUser());
	const optimistic = useFavoritesOptimistic();
	const favoriteIds = favoriteStorage.useIds();
	const [isPending, setIsPending] = useState(false);

	const onToggle = async () => {
		if (!canToggleFavorite || isPending) {
			return;
		}

		setIsPending(true);
		try {
			const result = await toggleFavorite(show.id, optimistic);
			notifyFavoriteToggle(result);
		} finally {
			setIsPending(false);
		}
	};

	return {
		variant,
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: formatPremiereYear(show.premiered),
		summary: stripHtml(show.summary) || "Описание отсутствует",
		isFavorite: canToggleFavorite && favoriteIds.has(show.id),
		isPending,
		canToggleFavorite,
		onToggle,
	};
};
