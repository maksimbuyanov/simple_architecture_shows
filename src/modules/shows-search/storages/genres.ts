import { BaseStorage, observable } from "~/libs/base-storage";

export class Genres extends BaseStorage {
	@observable
	accessor genres: Map<string, boolean> = new Map();
	useGenres = this.createHook(() => this.genres);

	get selected() {
		return [...this.genres.entries()]
			.filter(([, selected]) => selected)
			.map(([genre]) => genre);
	}
}
export const genreStorage = new Genres();
