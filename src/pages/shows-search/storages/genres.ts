import { BaseStorage, observable } from "~/libs/base-storage";

export class Genres extends BaseStorage {
	@observable
	accessor genres: Map<string, boolean> = new Map();
	useGenres = this.createHook(() => this.genres);

	/**
	 * Жанры текущего запроса загружены — фильтр можно показывать и применять.
	 * Выставляется tasks вместе с genres.
	 */
	@observable
	accessor ready = false;
	useReady = this.createHook(() => this.ready);

	get selected() {
		return [...this.genres.entries()]
			.filter(([, selected]) => selected)
			.map(([genre]) => genre);
	}
}
export const genreStorage = new Genres();
