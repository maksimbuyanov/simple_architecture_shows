import { useMemo, useState, useSyncExternalStore } from "react";
import { Pagination } from "../../../../core/Pagination.ts";
import type { TvmazeShow } from "../../../../shared/api/tvmaze.ts";

export const useLocalPagination = <T>(requestResult: T[]) => {
	const pagination = useMemo(() => {
		return new Pagination(requestResult, 1, 3);
	}, [requestResult]);
	const currentPage = useSyncExternalStore(
		pagination.subscribe,
		() => pagination.slice,
	);
	const length = useSyncExternalStore(
		pagination.subscribe,
		() => pagination.totalCount,
	);
	const pageNumber = useSyncExternalStore(
		pagination.subscribe,
		() => pagination.currentPage,
	);

	return {
		onNextPage: pagination.next,
		onPrevPage: pagination.prev,
		list: currentPage,
		pageNumber,
		length,
	};
};

export const usePresenter = ({
	requestResult,
	status,
}: {
	status: string;
	requestResult: TvmazeShow[];
}) => {
	const [genres, setGenres] = useState<string[]>([]); // храним выбранные жанры
	const pagination = useLocalPagination(requestResult);
	return {
		genres,
		status,
		...pagination,
	};
};
