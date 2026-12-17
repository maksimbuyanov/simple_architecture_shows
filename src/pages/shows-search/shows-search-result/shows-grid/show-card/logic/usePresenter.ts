import { useState } from "react";

import { notifyFavoriteToggle } from "~/pages/shows-search/logic/favorite-toggle-notification";
import { useFavoritesOptimistic } from "~/pages/shows-search/logic/useFavoritesOptimistic";
import { useShowCardVariant } from "~/pages/shows-search/logic/useShowCardVariant";
import { formatPremiereYear } from "~/pages/shows-search/logic/utils/formatPremiereYear";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";
import { toggleFavorite } from "~/pages/shows-search/tasks/toggle-favorite";
import { userStorage } from "~/storages/user";
import { stripHtml } from "~/utils/html/strip-html";

import type { ShowCardProps } from "../types";

export function usePresenter({ show }: ShowCardProps) {
	const variant = useShowCardVariant();
	const optimistic = useFavoritesOptimistic();
	const canToggleFavorite = Boolean(userStorage.useUser());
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
		status: show.status,
		summary: stripHtml(show.summary) || "Описание отсутствует",
		isFavorite: canToggleFavorite && favoriteIds.has(show.id),
		isPending,
		canToggleFavorite,
		onToggle,
	};
}
