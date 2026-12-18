import { genreStorage } from "~/pages/shows-search/storages/genres";
import { createGenreMap } from "~/pages/shows-search/utils/createGenreMap";

/** Новый успешный поиск: заменить набор жанров и сбросить выбор */
export const replaceGenres = (genres: string[]) => {
	const next = createGenreMap(genres);
	genreStorage.genres = next;
	genreStorage.ready = next.size > 0;
};
