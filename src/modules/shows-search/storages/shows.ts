import type { PaginatedResult, Show } from "~/backend/contract/entities";
import { ListenerSyncExternalStorage } from "~/core/ListenerSyncExternalStorage";
import { observable } from "~/shared/decorators/observable";

export interface SuccessfulSearch {
	query: string;
	queryKey: string;
	result: PaginatedResult<Show>;
}

/**
 * Данные поиска, общие для задач и презентера. Без логики загрузки:
 * статусы, запросы и защита от гонок живут в tasks и презентере.
 */
export class Search extends ListenerSyncExternalStorage {
	@observable
	accessor query = "";

	@observable
	accessor result: PaginatedResult<Show> | null = null;
	useResult = this.createHook(() => this.result);

	lastSuccessful: SuccessfulSearch | null = null;
}
export const searchStorage = new Search();
