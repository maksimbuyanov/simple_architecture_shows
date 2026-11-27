import { notifyFavoriteToggle } from "~/modules/shows-search/logic/favorite-toggle-notification";
import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";

export const usePresenter = () => {
	const shows = favoriteStorage.useShows();
	const favoriteIds = favoriteStorage.useIds();
	const pendingIds = favoriteStorage.usePendingIds();

	// Снимок списка не фильтруем по favoriteIds: удалённая карточка остаётся,
	// пока список не перезапросят при следующем открытии drawer.
	const items = shows.map((show) => ({
		id: show.id,
		name: show.name,
		image: show.image?.medium,
		rating: show.rating.average,
		year: show.premiered?.slice(0, 4) ?? "—",
		isFavorite: favoriteIds.has(show.id),
		isPending: pendingIds.has(show.id),
		onToggle: () => {
			void toggleFavorite(show.id).then(notifyFavoriteToggle);
		},
	}));

	return { items };
};
