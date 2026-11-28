import { authStorage } from "~/modules/auth/storages/session";
import { notifyFavoriteToggle } from "~/modules/shows-search/logic/favorite-toggle-notification";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";
import { stripHtml } from "~/shared/utils/html";

import type { ShowsGridProps } from "../types";

export function usePresenter({ shows }: ShowsGridProps) {
	const user = authStorage.useUser();
	const canToggleFavorite = Boolean(user);
	const favoriteIds = favoriteStorage.useIds();
	const pendingIds = favoriteStorage.usePendingIds();

	const cards = shows.map((show) => ({
		id: show.id,
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: show.premiered?.slice(0, 4) ?? "—",
		status: show.status,
		summary: stripHtml(show.summary) || "Описание отсутствует",
		isFavorite: canToggleFavorite && favoriteIds.has(show.id),
		isPending: canToggleFavorite && pendingIds.has(show.id),
		canToggleFavorite,
		onToggle: () => {
			void toggleFavorite(show.id).then(notifyFavoriteToggle);
		},
	}));

	return { cards };
}
