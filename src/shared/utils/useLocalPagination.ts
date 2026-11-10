import { useMemo, useSyncExternalStore } from "react";
import { Pagination } from "~/core/Pagination";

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
	const totalPages = useSyncExternalStore(
		pagination.subscribe,
		() => pagination.totalPages,
	);

	return {
		onNextPage: pagination.next,
		onPrevPage: pagination.prev,
		onPageChange: pagination.setPage,
		list: currentPage,
		pageNumber,
		length,
		totalPages,
	};
};
