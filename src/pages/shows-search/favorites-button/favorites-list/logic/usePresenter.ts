import { favoriteStorage } from "~/pages/shows-search/storages/favorites";

export const usePresenter = () => ({
	shows: favoriteStorage.useShows(),
});
