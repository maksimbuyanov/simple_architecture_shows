import { genreStorage } from "~/modules/shows-search/storages/genres";

/** Новый успешный поиск: заменить набор жанров и сбросить выбор */
export const replaceGenres = (genres: string[]) => {
	const next = new Map<string, boolean>();
	for (const genre of genres) {
		next.set(genre, false);
	}
	genreStorage.setGenres(next);
};
