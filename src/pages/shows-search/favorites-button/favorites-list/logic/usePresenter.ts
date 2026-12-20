import { favoriteStorage } from "~/pages/shows-search/storages/favorites";
import { useShowCardVariant } from "~/pages/shows-search/utils/useShowCardVariant";

export const usePresenter = () => {
	const shows = favoriteStorage.useShows();
	const variant = useShowCardVariant();
	return { shows, variant };
};
