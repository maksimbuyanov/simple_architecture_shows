import { searchStorage } from "~/routes/shows-search/storages/shows";

import type { ShowsSearchResultProps } from "../types";

export const usePresenter = ({
	pageResult,
	onPageChange,
}: ShowsSearchResultProps) => {
	const status = searchStorage.useStatus();
	const list = pageResult?.items ?? [];
	const pageNumber = pageResult?.page ?? 1;
	// В каталоге полный размер выдачи неизвестен — разрешаем шаг вперёд по hasNext
	const totalPages =
		pageResult?.totalPages ?? pageNumber + (pageResult?.hasNext ? 1 : 0);

	return {
		status,
		list,
		pageNumber,
		totalPages,
		onPageChange,
	};
};
