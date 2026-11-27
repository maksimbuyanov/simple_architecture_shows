import { useSyncExternalStore } from "react";

import { notifyFavoriteToggle } from "~/modules/shows-search/logic/favorite-toggle-notification";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";
import { stripHtml } from "~/shared/utils/html";

import type { ShowsGridProps } from "../types";

export function usePresenter({ shows }: ShowsGridProps) {
	const favoriteIds = useSyncExternalStore(
		favoriteStorage.subscribe,
		() => favoriteStorage.ids,
	);
	const pendingIds = useSyncExternalStore(
		favoriteStorage.subscribe,
		() => favoriteStorage.pendingIds,
	);

	const cards = shows.map((show) => ({
		id: show.id,
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: show.premiered?.slice(0, 4) ?? "—",
		status: show.status,
		summary: stripHtml(show.summary) || "Описание отсутствует",
		isFavorite: favoriteIds.has(show.id),
		isPending: pendingIds.has(show.id),
		onToggle: () => {
			void toggleFavorite(show.id).then(notifyFavoriteToggle);
		},
	}));

	return { cards };
}
