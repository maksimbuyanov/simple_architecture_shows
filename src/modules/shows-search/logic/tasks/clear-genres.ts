import { genreStorage } from "~/modules/shows-search/storages/genres";

/** Снять все отметки жанров — состояние «Все» */
export const clearGenres = () => {
	const next = new Map<string, boolean>();
	for (const genre of genreStorage.genres.keys()) {
		next.set(genre, false);
	}
	genreStorage.setGenres(next);
};
