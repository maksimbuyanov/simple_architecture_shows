import { createGenreMap } from "~/pages/shows-search/logic/utils/createGenreMap";
import { genreStorage } from "~/pages/shows-search/storages/genres";

/** Снять все отметки жанров — состояние «Все» */
export const clearGenres = () => {
	genreStorage.genres = createGenreMap(genreStorage.genres.keys());
};
