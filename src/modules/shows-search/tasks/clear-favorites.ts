import { favoriteStorage } from "../storages/favorites";

/**
 * Сбросить клиентский снимок избранного: id и список для drawer.
 *
 * Снимок принадлежит странице каталога: он живёт, пока страница открыта,
 * и чистится, когда пользователь покидает страницу или становится гостем.
 */
export const clearFavorites = (): void => {
	favoriteStorage.ids = new Set();
	favoriteStorage.shows = [];
};
