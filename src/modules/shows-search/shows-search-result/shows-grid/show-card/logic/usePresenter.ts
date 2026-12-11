import { useState } from "react";

import { notifyFavoriteToggle } from "~/modules/shows-search/logic/favorite-toggle-notification";
import { useFavoritesOptimistic } from "~/modules/shows-search/logic/useFavoritesOptimistic";
import { useShowCardVariant } from "~/modules/shows-search/logic/useShowCardVariant";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";
import { userStorage } from "~/storages/user";

import type { ShowCardProps } from "../types";
import { stripHtml } from "./utils/stripHtml";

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
		year: show.premiered?.slice(0, 4) ?? "—",
		status: show.status,
		summary: stripHtml(show.summary) || "Описание отсутствует",
		isFavorite: canToggleFavorite && favoriteIds.has(show.id),
		isPending,
		canToggleFavorite,
		onToggle,
	};
}
