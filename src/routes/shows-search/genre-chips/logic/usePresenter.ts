import { genreStorage } from "~/routes/shows-search/storages/genres";

import { useGenreFilter } from "./useGenreFilter";

const EMPTY_GENRES = new Map<string, boolean>();

export const usePresenter = () => {
	const genres = genreStorage.useGenres();
	const ready = genreStorage.useReady();
	const { onSelect, onAll } = useGenreFilter();

	const visibleGenres = ready ? genres : EMPTY_GENRES;
	const chips = [...visibleGenres.entries()].map(([genre, state]) => ({
		genre,
		state,
		onToggle: () => onSelect(genre, !state),
	}));

	return {
		isEmpty: visibleGenres.size === 0,
		isSelectedAll: [...visibleGenres.values()].every((state) => !state),
		chips,
		onAll,
	};
};
