import { useState } from "react";

import { notifyFavoriteToggle } from "~/pages/shows-search/logic/favorite-toggle-notification";
import { useFavoritesOptimistic } from "~/pages/shows-search/logic/useFavoritesOptimistic";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";
import { toggleFavorite } from "~/pages/shows-search/tasks/toggle-favorite";
import { userStorage } from "~/storages/user";

import type { FavoriteCardProps } from "../types";

export function usePresenter({ show }: FavoriteCardProps) {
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
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: show.premiered?.slice(0, 4) ?? "—",
		isFavorite: canToggleFavorite && favoriteIds.has(show.id),
		isPending,
		canToggleFavorite,
		onToggle,
	};
}
