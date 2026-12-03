import type { Show } from "~/backend/contract/entities";
import { BaseStorage } from "~/libs/base-storage";
import { observable } from "~/shared/decorators/observable";

/** Данные избранного. Мутации — только присваиванием полей. */
export class Favorites extends BaseStorage {
	@observable
	accessor shows: Show[] = [];
	useShows = this.createHook(() => this.shows);

	@observable
	accessor ids: ReadonlySet<Show["id"]> = new Set();
	useIds = this.createHook(() => this.ids);
}
export const favoriteStorage = new Favorites();
