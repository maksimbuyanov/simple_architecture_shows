import { genreStorage } from "~/pages/shows-search/storages/genres";

import { createGenreMap } from "../utils/createGenreMap";

/** Снять все отметки жанров — состояние «Все» */
export const clearGenres = () => {
	genreStorage.genres = createGenreMap(genreStorage.genres.keys());
};
