import type { Show } from "~/backend/contract/entities";
import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

export class Favorites extends ListenerSyncExternalStorage {
	useIds = this.createHook(() => this.ids);
	usePendingIds = this.createHook(() => this.pendingIds);

	@observable
	accessor count = 0;

	@observable
	accessor isLoadingShows = false;
	useIsLoading = this.createHook(() => this.isLoadingShows);

	@observable
	accessor shows: Show[] = [];
	useShows = this.createHook(() => this.shows);

	private _ids = new Set<Show["id"]>();

	get ids() {
		return this._ids;
	}

	/** id, по которым прямо сейчас идёт запрос add/delete — контрол дизейблим */
	private _pendingIds = new Set<Show["id"]>();

	get pendingIds() {
		return this._pendingIds;
	}

	setIds(ids: Show["id"][]) {
		this._ids = new Set(ids);
		this.emitChange();
	}

	addId(id: Show["id"]) {
		this._ids = new Set(this._ids.add(id));
		this.emitChange();
	}

	deleteId(id: Show["id"]) {
		this._ids.delete(id);
		this._ids = new Set(this._ids);
		this.emitChange();
	}

	addPending(id: Show["id"]) {
		this._pendingIds = new Set(this._pendingIds.add(id));
		this.emitChange();
	}

	deletePending(id: Show["id"]) {
		this._pendingIds.delete(id);
		this._pendingIds = new Set(this._pendingIds);
		this.emitChange();
	}
}

export const favoriteStorage = new Favorites();
