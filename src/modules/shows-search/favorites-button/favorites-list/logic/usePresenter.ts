import { favoriteStorage } from "~/modules/shows-search/storages/favorites";
import { toggleFavorite } from "~/modules/shows-search/tasks/toggle-favorite";

export const usePresenter = () => {
	const shows = favoriteStorage.useShows();
	const loading = favoriteStorage.useIsLoading();
	const favoriteIds = favoriteStorage.useIds();
	const pendingIds = favoriteStorage.usePendingIds();

	// Оптимистично: удалённые из избранного исчезают сразу, при ошибке вернутся
	const items = shows
		.filter((show) => favoriteIds.has(show.id))
		.map((show) => ({
			id: show.id,
			name: show.name,
			image: show.image?.medium,
			rating: show.rating.average,
			year: show.premiered?.slice(0, 4) ?? "—",
			isPending: pendingIds.has(show.id),
			onToggle: () => toggleFavorite(show.id),
		}));

	return { items, loading };
};
