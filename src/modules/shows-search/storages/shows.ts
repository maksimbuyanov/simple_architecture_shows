import type { PaginatedResult, Show } from "~/backend/contract/entities";
import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

export type SearchStatus = "idle" | "loading" | "success" | "error";
export type GenresStatus = "idle" | "loading" | "ready" | "error";

export interface SuccessfulSearch {
	query: string;
	queryKey: string;
	page: number;
	result: PaginatedResult<Show>;
}

export class Search extends ListenerSyncExternalStorage {
	@observable
	accessor query = "";

	@observable
	accessor result: PaginatedResult<Show> | null = null;

	@observable
	accessor page = 1;

	@observable
	accessor status: SearchStatus = "idle";

	@observable
	accessor genresStatus: GenresStatus = "idle";

	useResult = this.createHook(() => this.result);
	useStatus = this.createHook(() => this.status);
	useGenresStatus = this.createHook(() => this.genresStatus);

	lastSuccessful: SuccessfulSearch | null = null;

	private requestId = 0;

	beginRequest = () => {
		this.requestId += 1;
		return this.requestId;
	};

	isCurrentRequest = (id: number) => id === this.requestId;
}
export const searchStorage = new Search();
