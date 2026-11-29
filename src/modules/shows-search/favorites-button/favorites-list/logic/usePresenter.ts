import { favoriteStorage } from "~/modules/shows-search/storages/favorites";

export const usePresenter = () => ({
	shows: favoriteStorage.useShows(),
});
