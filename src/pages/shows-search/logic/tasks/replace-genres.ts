import { genreStorage } from "~/pages/shows-search/storages/genres";

import { createGenreMap } from "../utils/createGenreMap";

/** Новый успешный поиск: заменить набор жанров и сбросить выбор */
export const replaceGenres = (genres: string[]) => {
	genreStorage.genres = createGenreMap(genres);
};
