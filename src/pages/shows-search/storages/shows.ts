import type { PaginatedResult, Show } from "~/backend/contract/entities";
import { BaseStorage, observable } from "~/libs/base-storage";

export type SearchStatus = "idle" | "loading" | "success" | "error";

export interface SuccessfulSearch {
	query: string;
	queryKey: string;
	result: PaginatedResult<Show>;
}

/**
 * Данные и состояние поиска, общие для страницы, строки поиска и выдачи.
 * Запросы и защита от гонок живут в tasks; статус меняют презентеры.
 */
export class Search extends BaseStorage {
	@observable
	accessor query = "";

	@observable
	accessor result: PaginatedResult<Show> | null = null;
	useResult = this.createHook(() => this.result);

	@observable
	accessor status: SearchStatus = "idle";
	useStatus = this.createHook(() => this.status);

	lastSuccessful: SuccessfulSearch | null = null;
}
export const searchStorage = new Search();
