import type { Show } from "~/backend/contract/entities";
import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

/** Данные избранного. Мутации — только заменой поля через сеттер. */
export class Favorites extends ListenerSyncExternalStorage {
	@observable
	accessor shows: Show[] = [];
	useShows = this.createHook(() => this.shows);

	@observable
	accessor ids: ReadonlySet<Show["id"]> = new Set();
	useIds = this.createHook(() => this.ids);

	@observable
	accessor pendingIds: ReadonlySet<Show["id"]> = new Set();
	usePendingIds = this.createHook(() => this.pendingIds);
}
export const favoriteStorage = new Favorites();
