import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

export class Genres extends ListenerSyncExternalStorage {
	@observable
	accessor genres: Map<string, boolean> = new Map();
	useGenres = this.createHook(() => this.genres);

	get selected() {
		return [...this.genres.entries()]
			.filter(([, selected]) => selected)
			.map(([genre]) => genre);
	}

	setGenres(genres: Map<string, boolean>) {
		this.genres = genres;
	}
}
export const genreStorage = new Genres();
