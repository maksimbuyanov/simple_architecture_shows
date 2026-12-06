import { useState } from "react";

import { notifyFavoriteToggle } from "~/modules/shows-search/logic/favorite-toggle-notification";
import { useShowCardVariant } from "~/modules/shows-search/logic/useShowCardVariant";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";
import { stripHtml } from "~/shared/utils/html";
import { userStorage } from "~/storages/user";

import type { ShowCardProps } from "../types";

export function usePresenter({ show }: ShowCardProps) {
	const variant = useShowCardVariant();
	const canToggleFavorite = Boolean(userStorage.useUser());
	const favoriteIds = favoriteStorage.useIds();
	const [isPending, setIsPending] = useState(false);

	const onToggle = async () => {
		if (!canToggleFavorite || isPending) {
			return;
		}

		setIsPending(true);
		try {
			const result = await toggleFavorite(show.id);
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
