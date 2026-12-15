import { useShowCardVariant } from "~/pages/shows-search/logic/useShowCardVariant";
import { favoriteStorage } from "~/pages/shows-search/storages/favorites";

export const usePresenter = () => {
	const shows = favoriteStorage.useShows();
	const variant = useShowCardVariant();
	return { shows, variant };
};
