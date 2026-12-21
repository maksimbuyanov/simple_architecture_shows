import { favoriteStorage } from "~/routes/shows-search/storages/favorites";
import { useShowCardVariant } from "~/routes/shows-search/utils/useShowCardVariant";

export const usePresenter = () => {
	const shows = favoriteStorage.useShows();
	const variant = useShowCardVariant();
	return { shows, variant };
};
