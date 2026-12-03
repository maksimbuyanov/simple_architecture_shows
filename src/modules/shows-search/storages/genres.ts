import { BaseStorage } from "~/libs/base-storage";
import { observable } from "~/shared/decorators/observable";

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
