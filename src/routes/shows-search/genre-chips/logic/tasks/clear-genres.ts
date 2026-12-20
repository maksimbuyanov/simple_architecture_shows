import { genreStorage } from "~/routes/shows-search/storages/genres";
import { createGenreMap } from "~/routes/shows-search/utils/createGenreMap";

/** Снять все отметки жанров — состояние «Все» */
export const clearGenres = () => {
	genreStorage.genres = createGenreMap(genreStorage.genres.keys());
};
