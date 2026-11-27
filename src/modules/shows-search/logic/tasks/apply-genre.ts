import { genreStorage } from "~/modules/shows-search/storages/genres";

/** Поставить или снять отметку одного жанра */
export const applyGenre = (genre: string, checked: boolean) => {
	const next = new Map(genreStorage.genres);
	next.set(genre, checked);
	genreStorage.setGenres(next);
};
